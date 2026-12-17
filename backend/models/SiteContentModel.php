<?php
/**
 * Site Content Model — Settings, Plans, Programs, Equipment, Workouts, Supplements, Nutrition, Videos, Gallery, Coaches, Media
 */

declare(strict_types=1);

require_once __DIR__ . '/../config/database.php';

final class SiteContentModel
{
    public static function getSettings(): array
    {
        $pdo = Database::connection();
        $stmt = $pdo->query('SELECT * FROM website_settings WHERE id = 1 LIMIT 1');
        $row = $stmt->fetch();
        return $row ?: [];
    }

    public static function getPlans(bool $onlyActive = true): array
    {
        $pdo = Database::connection();
        $sql = $onlyActive
            ? 'SELECT * FROM membership_plans WHERE is_active = 1 ORDER BY display_order ASC, id ASC'
            : 'SELECT * FROM membership_plans ORDER BY display_order ASC, id ASC';
        $rows = $pdo->query($sql)->fetchAll();
        foreach ($rows as &$r) {
            $decoded = json_decode((string) ($r['features_json'] ?? '[]'), true);
            $r['features'] = is_array($decoded) ? $decoded : [];
            $r['price_inr'] = (float) $r['price_inr'];
            unset($r['features_json']);
        }
        return $rows;
    }

    public static function getPrograms(bool $onlyActive = true): array
    {
        $pdo = Database::connection();
        $sql = $onlyActive
            ? 'SELECT * FROM fitness_programs WHERE is_active = 1 ORDER BY display_order ASC, id ASC'
            : 'SELECT * FROM fitness_programs ORDER BY display_order ASC, id ASC';
        $rows = $pdo->query($sql)->fetchAll();
        foreach ($rows as &$r) {
            $cats = json_decode((string) ($r['relevant_categories_json'] ?? '[]'), true);
            $r['relevant_categories'] = is_array($cats) ? $cats : [];
            unset($r['relevant_categories_json']);
        }
        return $rows;
    }

    public static function getEquipmentWithItems(bool $onlyActive = true): array
    {
        $pdo = Database::connection();
        $catSql = $onlyActive
            ? 'SELECT * FROM equipment_categories WHERE is_active = 1 ORDER BY display_order ASC, id ASC'
            : 'SELECT * FROM equipment_categories ORDER BY display_order ASC, id ASC';
        $cats = $pdo->query($catSql)->fetchAll();

        $itemSql = $onlyActive
            ? 'SELECT * FROM equipment_items WHERE is_active = 1 ORDER BY display_order ASC, id ASC'
            : 'SELECT * FROM equipment_items ORDER BY display_order ASC, id ASC';
        $items = $pdo->query($itemSql)->fetchAll();

        $byCat = [];
        foreach ($items as $item) {
            $byCat[(int) $item['category_id']][] = $item;
        }
        foreach ($cats as &$cat) {
            $cat['items'] = $byCat[(int) $cat['id']] ?? [];
        }
        return $cats;
    }

    public static function getWorkoutsWithExercises(bool $onlyActive = true): array
    {
        $pdo = Database::connection();
        $catSql = $onlyActive
            ? 'SELECT * FROM workout_categories WHERE is_active = 1 ORDER BY display_order ASC, id ASC'
            : 'SELECT * FROM workout_categories ORDER BY display_order ASC, id ASC';
        $cats = $pdo->query($catSql)->fetchAll();

        $exSql = $onlyActive
            ? 'SELECT * FROM exercises WHERE is_active = 1 ORDER BY display_order ASC, id ASC'
            : 'SELECT * FROM exercises ORDER BY display_order ASC, id ASC';
        $exercises = $pdo->query($exSql)->fetchAll();

        $byCat = [];
        foreach ($exercises as $ex) {
            $steps = json_decode((string) ($ex['instructions_json'] ?? '[]'), true);
            $ex['instructions'] = is_array($steps) ? $steps : [];
            unset($ex['instructions_json']);
            $byCat[(int) $ex['category_id']][] = $ex;
        }

        foreach ($cats as &$cat) {
            $cat['exercises'] = $byCat[(int) $cat['id']] ?? [];
        }
        return $cats;
    }

    public static function getSupplements(bool $onlyPublished = true): array
    {
        $pdo = Database::connection();
        $sql = $onlyPublished
            ? 'SELECT * FROM supplement_products WHERE is_published = 1 ORDER BY display_order ASC, id ASC'
            : 'SELECT * FROM supplement_products ORDER BY display_order ASC, id ASC';
        return $pdo->query($sql)->fetchAll();
    }

    public static function getNutritionArticles(bool $onlyPublished = true): array
    {
        $pdo = Database::connection();
        $sql = $onlyPublished
            ? 'SELECT * FROM nutrition_articles WHERE is_published = 1 ORDER BY display_order ASC, id ASC'
            : 'SELECT * FROM nutrition_articles ORDER BY display_order ASC, id ASC';
        $rows = $pdo->query($sql)->fetchAll();
        foreach ($rows as &$r) {
            $r['sections'] = json_decode((string) ($r['content_sections_json'] ?? '[]'), true) ?: [];
            $r['key_points'] = json_decode((string) ($r['key_points_json'] ?? '[]'), true) ?: [];
            $r['faq'] = json_decode((string) ($r['faq_json'] ?? '[]'), true) ?: [];
            unset($r['content_sections_json'], $r['key_points_json'], $r['faq_json']);
        }
        return $rows;
    }

    public static function getGalleryPhotos(bool $onlyPublished = true): array
    {
        $pdo = Database::connection();
        $sql = $onlyPublished
            ? 'SELECT * FROM gallery_photos WHERE is_published = 1 ORDER BY display_order ASC, id ASC'
            : 'SELECT * FROM gallery_photos ORDER BY display_order ASC, id ASC';
        return $pdo->query($sql)->fetchAll();
    }

    public static function getVideos(bool $publicView = true): array
    {
        $pdo = Database::connection();
        $rows = $pdo->query('SELECT * FROM training_videos ORDER BY slot_number ASC LIMIT 4')->fetchAll();
        if ($publicView) {
            foreach ($rows as &$r) {
                if ((int) $r['is_published'] !== 1) {
                    $r['video_url'] = null;
                }
            }
        }
        return $rows;
    }

    public static function getCoaches(bool $onlyPublished = true): array
    {
        $pdo = Database::connection();
        $sql = $onlyPublished
            ? 'SELECT * FROM coaches WHERE is_published = 1 ORDER BY is_senior DESC, display_order ASC, id ASC'
            : 'SELECT * FROM coaches ORDER BY is_senior DESC, display_order ASC, id ASC';
        return $pdo->query($sql)->fetchAll();
    }

    public static function getMediaAssets(): array
    {
        $pdo = Database::connection();
        return $pdo->query('SELECT * FROM media_assets ORDER BY created_at DESC, id DESC')->fetchAll();
    }
}
