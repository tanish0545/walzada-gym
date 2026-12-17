<?php
/**
 * Local Development Router for PHP Built-in Web Server
 * Run: php -S 127.0.0.1:8000 backend/router.php
 */

declare(strict_types=1);

$uriPath = (string) parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);

// Serve uploaded media safely with range request support for HTML5 video
if (str_starts_with($uriPath, '/uploads/')) {
    $uploadsRoot = realpath(__DIR__ . DIRECTORY_SEPARATOR . 'uploads');
    $rel = str_replace(['/', '..'], [DIRECTORY_SEPARATOR, ''], substr($uriPath, strlen('/uploads/')));
    $target = $uploadsRoot ? realpath($uploadsRoot . DIRECTORY_SEPARATOR . $rel) : false;

    if (!$uploadsRoot || !$target || !str_starts_with($target, $uploadsRoot) || !is_file($target)) {
        http_response_code(404);
        exit;
    }

    $ext = strtolower(pathinfo($target, PATHINFO_EXTENSION));
    $mimeMap = [
        'jpg' => 'image/jpeg',
        'jpeg' => 'image/jpeg',
        'png' => 'image/png',
        'webp' => 'image/webp',
        'mp4' => 'video/mp4',
        'webm' => 'video/webm',
    ];
    $mime = $mimeMap[$ext] ?? 'application/octet-stream';
    $size = filesize($target);

    header("Content-Type: {$mime}");
    header('Accept-Ranges: bytes');
    header('Cache-Control: public, max-age=86400');

    if (isset($_SERVER['HTTP_RANGE']) && preg_match('/bytes=(\d+)-(\d*)/', $_SERVER['HTTP_RANGE'], $matches)) {
        $start = (int) $matches[1];
        $end = $matches[2] !== '' ? min((int) $matches[2], $size - 1) : ($size - 1);
        if ($start > $end || $start >= $size) {
            http_response_code(416);
            header("Content-Range: bytes */{$size}");
            exit;
        }
        $length = $end - $start + 1;
        http_response_code(206);
        header("Content-Range: bytes {$start}-{$end}/{$size}");
        header("Content-Length: {$length}");
        $fp = fopen($target, 'rb');
        fseek($fp, $start);
        echo fread($fp, $length);
        fclose($fp);
        exit;
    }

    header("Content-Length: {$size}");
    readfile($target);
    exit;
}

if (str_starts_with($uriPath, '/api')) {
    require __DIR__ . '/api/index.php';
    exit;
}

http_response_code(404);
header('Content-Type: application/json; charset=utf-8');
echo json_encode(['success' => false, 'message' => 'Route not handled by backend router.']);
