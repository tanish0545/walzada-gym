<?php
/**
 * Safe Redesign Schema & Seed Migration
 * Preserves existing admins, enquiries, settings, coaches, and video uploads
 * while removing Gym Cafe tables and creating Equipment, Programs, Supplements, and Gallery tables.
 *
 * Run: php backend/setup/migrate_redesign.php
 */

declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(403);
    exit("Forbidden: Migration script must run via CLI.\n");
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

    $schemaSql = str_replace('`walzade_fitness`', "`{$dbname}`", (string) file_get_contents($schemaFile));
    $pdo->exec($schemaSql);
    $pdo->exec("USE `{$dbname}`");
    $hasHeroCol = $pdo->query("SHOW COLUMNS FROM `website_settings` LIKE 'hero_image_url'")->fetch();
    if (!$hasHeroCol) {
        $pdo->exec("ALTER TABLE `website_settings` ADD COLUMN `hero_image_url` VARCHAR(500) NOT NULL DEFAULT '/images/hero-interior-split.webp' AFTER `logo_text`");
    }
    echo "[OK] Applied redesigned database schema on `{$dbname}`.\n";

    $seedSql = str_replace('`walzade_fitness`', "`{$dbname}`", (string) file_get_contents($seedFile));
    $pdo->exec($seedSql);
    echo "[OK] Applied redesigned seed data and removed legacy Gym Cafe tables.\n";
} catch (Throwable $e) {
    fwrite(STDERR, "[ERROR] Migration failed: " . $e->getMessage() . "\n");
    exit(1);
}
