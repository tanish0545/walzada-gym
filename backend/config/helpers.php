<?php
/**
 * Shared HTTP, Validation, Upload, and Utility Helpers
 */

declare(strict_types=1);

function jsonResponse(array $payload, int $status = 200): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function getJsonBody(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return [];
    }
    $decoded = json_decode($raw, true);
    if (!is_array($decoded)) {
        jsonResponse(['success' => false, 'message' => 'Invalid JSON request payload.'], 400);
    }
    return $decoded;
}

function cleanString(?string $val, int $maxLength = 500): string
{
    if ($val === null) {
        return '';
    }
    $clean = trim(strip_tags($val));
    if (mb_strlen($clean, 'UTF-8') > $maxLength) {
        $clean = mb_substr($clean, 0, $maxLength, 'UTF-8');
    }
    return $clean;
}

function cleanRichText(?string $val, int $maxLength = 4000): string
{
    if ($val === null) {
        return '';
    }
    $clean = trim(strip_tags($val));
    if (mb_strlen($clean, 'UTF-8') > $maxLength) {
        $clean = mb_substr($clean, 0, $maxLength, 'UTF-8');
    }
    return $clean;
}

function cleanUrl(?string $val, int $maxLength = 500): string
{
    $trimmed = trim((string) ($val ?? ''));
    if ($trimmed === '') {
        return '';
    }
    if (str_starts_with($trimmed, '/')) {
        return mb_substr($trimmed, 0, $maxLength, 'UTF-8');
    }
    $valid = filter_var($trimmed, FILTER_VALIDATE_URL);
    if ($valid === false) {
        return '';
    }
    $scheme = strtolower((string) parse_url($valid, PHP_URL_SCHEME));
    if (!in_array($scheme, ['http', 'https'], true)) {
        return '';
    }
    return mb_substr($valid, 0, $maxLength, 'UTF-8');
}

function slugify(string $text): string
{
    $slug = strtolower(trim($text));
    $slug = preg_replace('/[^a-z0-9]+/', '-', $slug) ?? '';
    $slug = trim($slug, '-');
    return $slug !== '' ? $slug : 'item-' . bin2hex(random_bytes(3));
}

function generateReferenceNumber(string $prefix): string
{
    $datePart = date('ymd');
    $randPart = strtoupper(bin2hex(random_bytes(3)));
    return sprintf('WHFC-%s-%s-%s', $prefix, $datePart, $randPart);
}

function validatePhoneNumber(string $phone): bool
{
    $digits = preg_replace('/[^\d]/', '', $phone) ?? '';
    $len = strlen($digits);
    return $len >= 10 && $len <= 15;
}

function getClientIp(): string
{
    return substr((string) ($_SERVER['REMOTE_ADDR'] ?? '127.0.0.1'), 0, 45);
}

function uploadRootDir(): string
{
    return dirname(__DIR__) . DIRECTORY_SEPARATOR . 'uploads';
}

function ensureUploadDirs(): void
{
    $root = uploadRootDir();
    foreach (['images', 'videos'] as $sub) {
        $dir = $root . DIRECTORY_SEPARATOR . $sub;
        if (!is_dir($dir)) {
            mkdir($dir, 0755, true);
        }
    }
}

/**
 * Validates and persists an uploaded image (JPG, PNG, WEBP) securely.
 */
function handleImageUpload(array $file, int $maxBytes): array
{
    if (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
        throw new RuntimeException('Image upload failed or no file provided.');
    }
    if ((int) ($file['size'] ?? 0) > $maxBytes || (int) ($file['size'] ?? 0) <= 0) {
        throw new RuntimeException('Image exceeds allowed file size limit.');
    }

    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $mime = (string) $finfo->file($file['tmp_name']);
    $allowed = [
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/webp' => 'webp',
    ];

    if (!isset($allowed[$mime])) {
        throw new RuntimeException('Unsupported image format. Only JPG, PNG, and WEBP are allowed.');
    }

    ensureUploadDirs();
    $ext = $allowed[$mime];
    $safeName = 'img_' . date('Ymd_His') . '_' . bin2hex(random_bytes(6)) . '.' . $ext;
    $destPath = uploadRootDir() . DIRECTORY_SEPARATOR . 'images' . DIRECTORY_SEPARATOR . $safeName;

    if (!move_uploaded_file($file['tmp_name'], $destPath)) {
        throw new RuntimeException('Unable to save uploaded image.');
    }

    return [
        'file_name' => $safeName,
        'original_name' => cleanString($file['name'] ?? $safeName, 200),
        'file_path' => '/uploads/images/' . $safeName,
        'mime_type' => $mime,
        'file_size_bytes' => (int) filesize($destPath),
        'asset_type' => 'image',
    ];
}

/**
 * Validates and persists an uploaded training video (MP4, WebM) securely.
 */
function handleVideoUpload(array $file, int $maxBytes): array
{
    if (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
        $errCode = (int) ($file['error'] ?? -1);
        if ($errCode === UPLOAD_ERR_INI_SIZE || $errCode === UPLOAD_ERR_FORM_SIZE) {
            throw new RuntimeException('Video file exceeds PHP server upload size configuration.');
        }
        throw new RuntimeException('Video upload failed or no file provided.');
    }
    if ((int) ($file['size'] ?? 0) > $maxBytes || (int) ($file['size'] ?? 0) <= 0) {
        throw new RuntimeException('Video file exceeds maximum permitted size.');
    }

    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $mime = (string) $finfo->file($file['tmp_name']);
    $allowed = [
        'video/mp4' => 'mp4',
        'video/webm' => 'webm',
    ];

    if (!isset($allowed[$mime])) {
        throw new RuntimeException('Unsupported video format. Please upload MP4 or WebM.');
    }

    ensureUploadDirs();
    $ext = $allowed[$mime];
    $safeName = 'vid_' . date('Ymd_His') . '_' . bin2hex(random_bytes(6)) . '.' . $ext;
    $destPath = uploadRootDir() . DIRECTORY_SEPARATOR . 'videos' . DIRECTORY_SEPARATOR . $safeName;

    if (!move_uploaded_file($file['tmp_name'], $destPath)) {
        throw new RuntimeException('Unable to store uploaded video file.');
    }

    return [
        'file_name' => $safeName,
        'original_name' => cleanString($file['name'] ?? $safeName, 200),
        'file_path' => '/uploads/videos/' . $safeName,
        'mime_type' => $mime,
        'file_size_bytes' => (int) filesize($destPath),
        'asset_type' => 'video',
    ];
}

function safeDeleteLocalUpload(?string $webPath): void
{
    if (!$webPath || !str_starts_with($webPath, '/uploads/')) {
        return;
    }
    $rel = str_replace(['/', '..'], [DIRECTORY_SEPARATOR, ''], substr($webPath, strlen('/uploads/')));
    $full = uploadRootDir() . DIRECTORY_SEPARATOR . ltrim($rel, DIRECTORY_SEPARATOR);
    $realRoot = realpath(uploadRootDir());
    $realTarget = realpath($full);
    if ($realRoot && $realTarget && str_starts_with($realTarget, $realRoot) && is_file($realTarget)) {
        @unlink($realTarget);
    }
}
