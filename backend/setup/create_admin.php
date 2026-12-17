<?php
/**
 * CLI Administrator Provisioning Script
 * Creates an initial administrator with password_hash() and must_change_password = 1.
 * NEVER uses a publicly known default password.
 *
 * Usage:
 *   php backend/setup/create_admin.php
 *   php backend/setup/create_admin.php --email="owner@example.com" --name="Club Owner"
 */

declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(403);
    exit("Forbidden: Admin creation script must be executed via CLI.\n");
}

require_once dirname(__DIR__) . '/config/env.php';
require_once dirname(__DIR__) . '/config/database.php';
require_once dirname(__DIR__) . '/config/helpers.php';

Env::load();

$opts = getopt('', ['email::', 'name::', 'password::']);
$name = cleanString($opts['name'] ?? Env::get('INITIAL_ADMIN_NAME', 'Club Administrator'), 120);
$email = strtolower(cleanString($opts['email'] ?? Env::get('INITIAL_ADMIN_EMAIL', ''), 180));
$password = (string) ($opts['password'] ?? Env::get('INITIAL_ADMIN_PASSWORD', ''));

if ($email === '' || filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
    echo "Enter administrator email: ";
    $email = strtolower(trim((string) fgets(STDIN)));
}

if (filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
    fwrite(STDERR, "[ERROR] Valid email address required.\n");
    exit(1);
}

$generatedPassword = false;
if ($password === '') {
    $password = bin2hex(random_bytes(8)) . '!W9';
    $generatedPassword = true;
}

if (strlen($password) < 8) {
    fwrite(STDERR, "[ERROR] Password must be at least 8 characters.\n");
    exit(1);
}

try {
    $pdo = Database::connection();
    $hash = password_hash($password, PASSWORD_DEFAULT);

    $check = $pdo->prepare('SELECT id FROM admins WHERE email = ? LIMIT 1');
    $check->execute([$email]);
    $existing = $check->fetch();

    if ($existing) {
        $upd = $pdo->prepare('UPDATE admins SET name = ?, password_hash = ?, must_change_password = 1, is_active = 1 WHERE id = ?');
        $upd->execute([$name, $hash, (int) $existing['id']]);
        echo "[OK] Existing admin password rotated for {$email} (password change required on login).\n";
    } else {
        $ins = $pdo->prepare('INSERT INTO admins (name, email, password_hash, must_change_password, is_active) VALUES (?, ?, ?, 1, 1)');
        $ins->execute([$name, $email, $hash]);
        echo "[OK] Initial administrator created for {$email}.\n";
    }

    if ($generatedPassword) {
        echo "\n=========================================================\n";
        echo "  One-time initial password: {$password}\n";
        echo "  Sign in at /admin/login and update it immediately.\n";
        echo "=========================================================\n";
    }
} catch (Throwable $e) {
    fwrite(STDERR, "[ERROR] Admin setup failed: " . $e->getMessage() . "\n");
    exit(1);
}
