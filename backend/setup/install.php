<?php
/**
 * CLI Database Installer — Schema & Initial Seed
 * Run from terminal: php backend/setup/install.php
 */

declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(403);
    exit("Forbidden: Setup script can only run from CLI.\n");
}

require_once dirname(__DIR__) . '/config/env.php';
Env::load();

$host = Env::get('DB_HOST', '127.0.0.1');
$port = Env::get('DB_PORT', '3306');
$dbname = Env::get('DB_NAME', 'walzade_fitness');
$user = Env::get('DB_USER', 'root');
$pass = Env::get('DB_PASS', '');

try {
    $pdo = new PDO(
        "mysql:host={$host};port={$port};charset=utf8mb4",
        $user,
        $pass,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::MYSQL_ATTR_MULTI_STATEMENTS => true,
        ]
    );

    $schemaFile = dirname(__DIR__) . '/database/database.sql';
    $seedFile = dirname(__DIR__) . '/database/seed.sql';

    $schemaSql = file_get_contents($schemaFile);
    if ($schemaSql === false) {
        throw new RuntimeException('Missing database.sql');
    }

    // Replace default db name if overridden in .env
    $schemaSql = str_replace('`walzade_fitness`', "`{$dbname}`", $schemaSql);
    $pdo->exec($schemaSql);
    echo "[OK] Database schema applied on `{$dbname}`.\n";

    if (is_file($seedFile)) {
        $seedSql = file_get_contents($seedFile);
        if ($seedSql !== false && trim($seedSql) !== '') {
            $seedSql = str_replace('`walzade_fitness`', "`{$dbname}`", $seedSql);
            $pdo->exec($seedSql);
            echo "[OK] Initial verified seed data applied.\n";
        }
    }

    // Ensure upload directories exist
    foreach (['images', 'videos'] as $sub) {
        $dir = dirname(__DIR__) . DIRECTORY_SEPARATOR . 'uploads' . DIRECTORY_SEPARATOR . $sub;
        if (!is_dir($dir)) {
            mkdir($dir, 0755, true);
        }
    }
    echo "[OK] Upload directories verified.\n";
} catch (Throwable $e) {
    fwrite(STDERR, "[ERROR] Installation failed: " . $e->getMessage() . "\n");
    exit(1);
}
