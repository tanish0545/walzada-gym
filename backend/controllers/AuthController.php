<?php
/**
 * Admin Authentication Controller
 */

declare(strict_types=1);

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/helpers.php';
require_once __DIR__ . '/../middleware/Security.php';

final class AuthController
{
    public static function me(): never
    {
        Security::startSession();
        $csrf = Security::csrfToken();
        $adminId = (int) ($_SESSION['admin_id'] ?? 0);

        if ($adminId <= 0) {
            jsonResponse([
                'success' => true,
                'authenticated' => false,
                'admin' => null,
                'csrf_token' => $csrf,
            ]);
        }

        $pdo = Database::connection();
        $stmt = $pdo->prepare('SELECT id, name, email, must_change_password, is_active, last_login_at FROM admins WHERE id = ? LIMIT 1');
        $stmt->execute([$adminId]);
        $admin = $stmt->fetch();

        if (!$admin || (int) $admin['is_active'] !== 1) {
            Security::destroySession();
            Security::startSession();
            jsonResponse([
                'success' => true,
                'authenticated' => false,
                'admin' => null,
                'csrf_token' => Security::csrfToken(),
            ]);
        }

        jsonResponse([
            'success' => true,
            'authenticated' => true,
            'admin' => [
                'id' => (int) $admin['id'],
                'name' => $admin['name'],
                'email' => $admin['email'],
                'must_change_password' => (int) $admin['must_change_password'],
                'last_login_at' => $admin['last_login_at'],
            ],
            'csrf_token' => $csrf,
        ]);
    }

    public static function login(): never
    {
        Security::verifyCsrf();
        $body = getJsonBody();

        $email = strtolower(cleanString($body['email'] ?? '', 180));
        $password = (string) ($body['password'] ?? '');

        if ($email === '' || filter_var($email, FILTER_VALIDATE_EMAIL) === false || $password === '') {
            jsonResponse(['success' => false, 'message' => 'Valid email and password are required.'], 422);
        }

        Security::checkRateLimit($email);

        $pdo = Database::connection();
        $stmt = $pdo->prepare('SELECT id, name, email, password_hash, must_change_password, is_active FROM admins WHERE email = ? LIMIT 1');
        $stmt->execute([$email]);
        $admin = $stmt->fetch();

        if (!$admin || (int) $admin['is_active'] !== 1 || !password_verify($password, (string) $admin['password_hash'])) {
            Security::recordLoginAttempt($email, false);
            jsonResponse(['success' => false, 'message' => 'Invalid email or password.'], 401);
        }

        Security::recordLoginAttempt($email, true);
        Security::createAdminSession((int) $admin['id']);

        $upd = $pdo->prepare('UPDATE admins SET last_login_at = NOW() WHERE id = ?');
        $upd->execute([(int) $admin['id']]);

        jsonResponse([
            'success' => true,
            'message' => 'Signed in successfully.',
            'admin' => [
                'id' => (int) $admin['id'],
                'name' => $admin['name'],
                'email' => $admin['email'],
                'must_change_password' => (int) $admin['must_change_password'],
            ],
            'csrf_token' => Security::csrfToken(),
        ]);
    }

    public static function logout(): never
    {
        Security::verifyCsrf();
        Security::destroySession();
        Security::startSession();
        jsonResponse([
            'success' => true,
            'message' => 'Logged out successfully.',
            'csrf_token' => Security::csrfToken(),
        ]);
    }

    public static function changePassword(): never
    {
        Security::verifyCsrf();
        $admin = Security::requireAdmin(true);
        $body = getJsonBody();

        $current = (string) ($body['current_password'] ?? '');
        $newPass = (string) ($body['new_password'] ?? '');

        if ($current === '' || strlen($newPass) < 8) {
            jsonResponse(['success' => false, 'message' => 'New password must be at least 8 characters long.'], 422);
        }
        if ($current === $newPass) {
            jsonResponse(['success' => false, 'message' => 'New password must differ from the current password.'], 422);
        }

        $pdo = Database::connection();
        $stmt = $pdo->prepare('SELECT password_hash FROM admins WHERE id = ? LIMIT 1');
        $stmt->execute([(int) $admin['id']]);
        $row = $stmt->fetch();

        if (!$row || !password_verify($current, (string) $row['password_hash'])) {
            jsonResponse(['success' => false, 'message' => 'Current password is incorrect.'], 401);
        }

        $hash = password_hash($newPass, PASSWORD_DEFAULT);
        $upd = $pdo->prepare('UPDATE admins SET password_hash = ?, must_change_password = 0 WHERE id = ?');
        $upd->execute([$hash, (int) $admin['id']]);

        jsonResponse([
            'success' => true,
            'message' => 'Password updated successfully.',
            'admin' => [
                'id' => (int) $admin['id'],
                'name' => $admin['name'],
                'email' => $admin['email'],
                'must_change_password' => 0,
            ],
            'csrf_token' => Security::csrfToken(),
        ]);
    }
}
