<?php
/**
 * Environment Loader & Application Configuration
 * Loads backend/.env into an immutable config helper without exposing secrets.
 */

declare(strict_types=1);

final class Env
{
    private static array $vars = [];
    private static bool $loaded = false;

    public static function load(?string $path = null): void
    {
        if (self::$loaded) {
            return;
        }

        $envPath = $path ?? dirname(__DIR__) . DIRECTORY_SEPARATOR . '.env';
        if (is_file($envPath) && is_readable($envPath)) {
            $lines = file($envPath, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
            if ($lines !== false) {
                foreach ($lines as $line) {
                    $trimmed = trim($line);
                    if ($trimmed === '' || str_starts_with($trimmed, '#')) {
                        continue;
                    }
                    $eqPos = strpos($trimmed, '=');
                    if ($eqPos === false) {
                        continue;
                    }
                    $key = trim(substr($trimmed, 0, $eqPos));
                    $value = trim(substr($trimmed, $eqPos + 1));
                    if (
                        strlen($value) >= 2 &&
                        (($value[0] === '"' && $value[-1] === '"') || ($value[0] === "'" && $value[-1] === "'"))
                    ) {
                        $value = substr($value, 1, -1);
                    }
                    self::$vars[$key] = $value;
                    if (!array_key_exists($key, $_ENV)) {
                        $_ENV[$key] = $value;
                    }
                }
            }
        }

        self::$loaded = true;
    }

    public static function get(string $key, ?string $default = null): ?string
    {
        self::load();
        if (array_key_exists($key, self::$vars)) {
            return self::$vars[$key];
        }
        $envVal = getenv($key);
        if ($envVal !== false) {
            return (string) $envVal;
        }
        return $_ENV[$key] ?? $default;
    }

    public static function int(string $key, int $default): int
    {
        $val = self::get($key);
        return ($val !== null && $val !== '' && is_numeric($val)) ? (int) $val : $default;
    }
}
