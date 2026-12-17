<?php
/**
 * CORS, Secure Session, CSRF, Rate-Limiting, and Admin Authorization Middleware
 */

declare(strict_types=1);

require_once __DIR__ . '/../config/env.php';
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/helpers.php';

final class Security
{
    public static function applyCors(): void
    {
        $allowedOrigin = Env::get('FRONTEND_ORIGIN', 'http://localhost:5173');
        $origin = $_SERVER['HTTP_ORIGIN'] ?? '';

        if ($origin !== '' && ($origin === $allowedOrigin || Env::get('APP_ENV') === 'local')) {
            header("Access-Control-Allow-Origin: {$origin}");
            header('Access-Control-Allow-Credentials: true');
            header('Vary: Origin');
        }

        header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
        header('Access-Control-Allow-Headers: Content-Type, X-CSRF-Token, Accept');
        header('X-Content-Type-Options: nosniff');
        header('X-Frame-Options: SAMEORIGIN');
        header('Referrer-Policy: strict-origin-when-cross-origin');

        if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
            http_response_code(204);
            exit;
        }
    }

    public static function startSession(): void
    {
        if (session_status() === PHP_SESSION_ACTIVE) {
            return;
        }

        $lifetime = Env::int('SESSION_LIFETIME_SECONDS', 7200);
        $isHttps = !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off';

        ini_set('session.use_strict_mode', '1');
        ini_set('session.cookie_httponly', '1');
        ini_set('session.gc_maxlifetime', (string) $lifetime);

        session_name('walzade_admin_sid');
        session_set_cookie_params([
            'lifetime' => $lifetime,
            'path' => '/',
            'secure' => $isHttps,
            'httponly' => true,
            'samesite' => 'Lax',
        ]);

        session_start();

        // Enforce idle session expiration
        $now = time();
        if (isset($_SESSION['last_activity']) && ($now - (int) $_SESSION['last_activity']) > $lifetime) {
            self::destroySession();
            session_start();
        }
        $_SESSION['last_activity'] = $now;

        if (empty($_SESSION['csrf_token'])) {
            $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
        }
    }

    public static function csrfToken(): string
    {
        self::startSession();
        return (string) $_SESSION['csrf_token'];
    }

    public static function verifyCsrf(): void
    {
        self::startSession();
        $headerToken = (string) ($_SERVER['HTTP_X_CSRF_TOKEN'] ?? '');
        $sessionToken = (string) ($_SESSION['csrf_token'] ?? '');
        if ($headerToken === '' || $sessionToken === '' || !hash_equals($sessionToken, $headerToken)) {
            jsonResponse([
                'success' => false,
                'message' => 'Security token missing or expired. Please refresh and try again.',
                'csrf_token' => self::csrfToken(),
            ], 403);
        }
    }

    public static function requireAdmin(bool $allowPasswordChangeOnly = false): array
    {
        self::startSession();
        $adminId = (int) ($_SESSION['admin_id'] ?? 0);
        if ($adminId <= 0) {
            jsonResponse(['success' => false, 'message' => 'Authentication required.'], 401);
        }

        $pdo = Database::connection();
        $stmt = $pdo->prepare('SELECT id, name, email, must_change_password, is_active, last_login_at FROM admins WHERE id = ? LIMIT 1');
        $stmt->execute([$adminId]);
        $admin = $stmt->fetch();

        if (!$admin || (int) $admin['is_active'] !== 1) {
            self::destroySession();
            jsonResponse(['success' => false, 'message' => 'Admin account unavailable.'], 401);
        }

        // Verify DB session record if tracked
        $sid = (string) ($_SESSION['db_session_id'] ?? '');
        if ($sid !== '') {
            $sStmt = $pdo->prepare('SELECT id, expires_at FROM admin_sessions WHERE id = ? AND admin_id = ? LIMIT 1');
            $sStmt->execute([$sid, $adminId]);
            $sessionRow = $sStmt->fetch();
            if (!$sessionRow || strtotime((string) $sessionRow['expires_at']) < time()) {
                self::destroySession();
                jsonResponse(['success' => false, 'message' => 'Session expired. Please sign in again.'], 401);
            }
            $lifetime = Env::int('SESSION_LIFETIME_SECONDS', 7200);
            $newExp = date('Y-m-d H:i:s', time() + $lifetime);
            $uStmt = $pdo->prepare('UPDATE admin_sessions SET expires_at = ? WHERE id = ?');
            $uStmt->execute([$newExp, $sid]);
        }

        if (!$allowPasswordChangeOnly && (int) $admin['must_change_password'] === 1) {
            jsonResponse([
                'success' => false,
                'must_change_password' => true,
                'message' => 'Password update required on first login before accessing admin features.',
            ], 403);
        }

        return $admin;
    }

    public static function checkRateLimit(string $email): void
    {
        $maxAttempts = Env::int('ADMIN_MAX_LOGIN_ATTEMPTS', 5);
        $lockoutMinutes = Env::int('ADMIN_LOCKOUT_MINUTES', 15);
        $ip = getClientIp();

        $pdo = Database::connection();
        $stmt = $pdo->prepare(
            'SELECT COUNT(*) AS fail_count FROM login_attempts
             WHERE (ip_address = ? OR email = ?)
               AND success = 0
               AND attempted_at >= (NOW() - INTERVAL ? MINUTE)'
        );
        $stmt->execute([$ip, $email, $lockoutMinutes]);
        $row = $stmt->fetch();

        if ($row && (int) $row['fail_count'] >= $maxAttempts) {
            jsonResponse([
                'success' => false,
                'message' => "Too many failed login attempts. Please wait {$lockoutMinutes} minutes before retrying.",
            ], 429);
        }
    }

    public static function recordLoginAttempt(string $email, bool $success): void
    {
        $pdo = Database::connection();
        $stmt = $pdo->prepare('INSERT INTO login_attempts (ip_address, email, success) VALUES (?, ?, ?)');
        $stmt->execute([getClientIp(), $email, $success ? 1 : 0]);
    }

    public static function createAdminSession(int $adminId): void
    {
        self::startSession();
        session_regenerate_id(true);
        $_SESSION['admin_id'] = $adminId;
        $_SESSION['last_activity'] = time();
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));

        $dbSid = bin2hex(random_bytes(32));
        $_SESSION['db_session_id'] = $dbSid;

        $lifetime = Env::int('SESSION_LIFETIME_SECONDS', 7200);
        $expiresAt = date('Y-m-d H:i:s', time() + $lifetime);

        $pdo = Database::connection();
        $stmt = $pdo->prepare(
            'INSERT INTO admin_sessions (id, admin_id, ip_address, user_agent, expires_at) VALUES (?, ?, ?, ?, ?)'
        );
        $stmt->execute([
            $dbSid,
            $adminId,
            getClientIp(),
            substr((string) ($_SERVER['HTTP_USER_AGENT'] ?? ''), 0, 250),
            $expiresAt,
        ]);
    }

    public static function destroySession(): void
    {
        if (session_status() === PHP_SESSION_ACTIVE) {
            $dbSid = (string) ($_SESSION['db_session_id'] ?? '');
            if ($dbSid !== '') {
                try {
                    $pdo = Database::connection();
                    $stmt = $pdo->prepare('DELETE FROM admin_sessions WHERE id = ?');
                    $stmt->execute([$dbSid]);
                } catch (Throwable) {
                    // Ignore DB error during teardown
                }
            }
            $_SESSION = [];
            if (ini_get('session.use_cookies')) {
                $params = session_get_cookie_params();
                setcookie(
                    session_name(),
                    '',
                    time() - 42000,
                    $params['path'],
                    $params['domain'],
                    $params['secure'],
                    $params['httponly']
                );
            }
            session_destroy();
        }
    }
}
