<?php
/**
 * Protected Admin CRUD Controller
 * Every method verifies active admin session and CSRF on state-changing requests.
 */

declare(strict_types=1);

require_once __DIR__ . '/../config/env.php';
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/helpers.php';
require_once __DIR__ . '/../middleware/Security.php';
require_once __DIR__ . '/../models/SiteContentModel.php';
require_once __DIR__ . '/../models/EnquiryModel.php';

final class AdminController
{
    public static function dashboard(): never
    {
        Security::requireAdmin();
        $stats = EnquiryModel::getDashboardStats();
        jsonResponse([
            'success' => true,
            'data' => $stats,
        ]);
    }

    // -------------------------------------------------------------------------
    // A. Website Settings
    // -------------------------------------------------------------------------
    public static function updateSettings(): never
    {
        Security::verifyCsrf();
        Security::requireAdmin();
        $body = getJsonBody();

        $pdo = Database::connection();
        $stmt = $pdo->prepare(
            'UPDATE website_settings SET
                business_name = ?, tagline = ?, city_region = ?, full_address = ?, address_confirmed = ?,
                reference_location_1 = ?, reference_location_2 = ?, google_maps_url = ?, google_maps_embed_url = ?,
                directions_url = ?, contact_number = ?, whatsapp_number = ?, email = ?,
                instagram_url = ?, facebook_url = ?, youtube_url = ?,
                working_days = ?, morning_hours = ?, evening_hours = ?, extended_closing = ?, sunday_status = ?,
                logo_url = ?, logo_text = ?, hero_image_url = ?
             WHERE id = 1'
        );

        $stmt->execute([
            cleanString($body['business_name'] ?? 'Walzade Health & Fitness Club', 180),
            cleanString($body['tagline'] ?? '', 255),
            cleanString($body['city_region'] ?? 'Nashik, Maharashtra, India', 180),
            cleanString($body['full_address'] ?? '', 500),
            !empty($body['address_confirmed']) ? 1 : 0,
            cleanString($body['reference_location_1'] ?? '', 180),
            cleanString($body['reference_location_2'] ?? '', 180),
            cleanUrl($body['google_maps_url'] ?? '', 500),
            cleanUrl($body['google_maps_embed_url'] ?? '', 700),
            cleanUrl($body['directions_url'] ?? '', 500),
            cleanString($body['contact_number'] ?? '', 40),
            cleanString($body['whatsapp_number'] ?? '', 40),
            cleanString($body['email'] ?? '', 180),
            cleanUrl($body['instagram_url'] ?? '', 300),
            cleanUrl($body['facebook_url'] ?? '', 300),
            cleanUrl($body['youtube_url'] ?? '', 300),
            cleanString($body['working_days'] ?? 'Monday to Saturday', 120),
            cleanString($body['morning_hours'] ?? '5:30 AM – 12:30 PM', 120),
            cleanString($body['evening_hours'] ?? '4:00 PM – 9:30 PM', 120),
            cleanString($body['extended_closing'] ?? 'Up to 10:00 PM', 120),
            cleanString($body['sunday_status'] ?? 'Please contact the gym for Sunday availability.', 255),
            cleanUrl($body['logo_url'] ?? '', 500),
            cleanString($body['logo_text'] ?? 'Walzade Health & Fitness Club', 120),
            cleanUrl($body['hero_image_url'] ?? '', 500) ?: '/images/hero-interior-split.webp',
        ]);

        jsonResponse([
            'success' => true,
            'message' => 'Website settings saved successfully.',
            'data' => SiteContentModel::getSettings(),
        ]);
    }

    // -------------------------------------------------------------------------
    // B. Membership Plans
    // -------------------------------------------------------------------------
    public static function plansList(): never
    {
        Security::requireAdmin();
        jsonResponse(['success' => true, 'data' => SiteContentModel::getPlans(false)]);
    }

    public static function createPlan(): never
    {
        Security::verifyCsrf();
        Security::requireAdmin();
        $body = getJsonBody();

        $name = cleanString($body['name'] ?? '', 120);
        $months = max(1, min(36, (int) ($body['duration_months'] ?? 1)));
        $durationLabel = cleanString($body['duration_label'] ?? ($months . ($months === 1 ? ' Month' : ' Months')), 80);
        $price = max(0, (float) ($body['price_inr'] ?? 0));
        $subtitle = cleanString($body['subtitle'] ?? '', 255);
        $features = is_array($body['features'] ?? null) ? array_values(array_map(fn($f) => cleanString((string) $f, 200), $body['features'])) : [];
        $slug = slugify($body['slug'] ?? $name) . '-' . bin2hex(random_bytes(2));

        if ($name === '' || $price <= 0) {
            jsonResponse(['success' => false, 'message' => 'Plan name and positive INR price are required.'], 422);
        }

        $pdo = Database::connection();
        $stmt = $pdo->prepare(
            'INSERT INTO membership_plans (slug, name, duration_months, duration_label, price_inr, subtitle, features_json, is_featured, is_active, display_order)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
        );
        $stmt->execute([
            $slug,
            $name,
            $months,
            $durationLabel,
            $price,
            $subtitle,
            json_encode($features, JSON_UNESCAPED_UNICODE),
            !empty($body['is_featured']) ? 1 : 0,
            isset($body['is_active']) ? (!empty($body['is_active']) ? 1 : 0) : 1,
            max(1, (int) ($body['display_order'] ?? 5)),
        ]);

        jsonResponse(['success' => true, 'message' => 'Membership plan created.', 'data' => SiteContentModel::getPlans(false)], 201);
    }

    public static function updatePlan(int $id): never
    {
        Security::verifyCsrf();
        Security::requireAdmin();
        $body = getJsonBody();

        $name = cleanString($body['name'] ?? '', 120);
        $months = max(1, min(36, (int) ($body['duration_months'] ?? 1)));
        $durationLabel = cleanString($body['duration_label'] ?? ($months . ($months === 1 ? ' Month' : ' Months')), 80);
        $price = max(0, (float) ($body['price_inr'] ?? 0));
        $subtitle = cleanString($body['subtitle'] ?? '', 255);
        $features = is_array($body['features'] ?? null) ? array_values(array_map(fn($f) => cleanString((string) $f, 200), $body['features'])) : [];

        if ($name === '' || $price <= 0) {
            jsonResponse(['success' => false, 'message' => 'Plan name and valid price are required.'], 422);
        }

        $pdo = Database::connection();
        $stmt = $pdo->prepare(
            'UPDATE membership_plans SET name = ?, duration_months = ?, duration_label = ?, price_inr = ?, subtitle = ?, features_json = ?, is_featured = ?, is_active = ?, display_order = ?
             WHERE id = ?'
        );
        $stmt->execute([
            $name,
            $months,
            $durationLabel,
            $price,
            $subtitle,
            json_encode($features, JSON_UNESCAPED_UNICODE),
            !empty($body['is_featured']) ? 1 : 0,
            !empty($body['is_active']) ? 1 : 0,
            max(1, (int) ($body['display_order'] ?? 1)),
            $id,
        ]);

        jsonResponse(['success' => true, 'message' => 'Membership plan updated.', 'data' => SiteContentModel::getPlans(false)]);
    }

    public static function deletePlan(int $id): never
    {
        Security::verifyCsrf();
        Security::requireAdmin();
        $pdo = Database::connection();
        $stmt = $pdo->prepare('DELETE FROM membership_plans WHERE id = ?');
        $stmt->execute([$id]);
        jsonResponse(['success' => true, 'message' => 'Membership plan deleted.', 'data' => SiteContentModel::getPlans(false)]);
    }

    // -------------------------------------------------------------------------
    // H. Enquiries Management & CSV Export
    // -------------------------------------------------------------------------
    public static function enquiriesList(): never
    {
        Security::requireAdmin();
        $type = cleanString($_GET['type'] ?? 'all', 30);
        $status = cleanString($_GET['status'] ?? 'all', 30);
        $rows = EnquiryModel::listUnified($type, $status);
        jsonResponse(['success' => true, 'data' => $rows]);
    }

    public static function updateEnquiry(string $type, int $id): never
    {
        Security::verifyCsrf();
        Security::requireAdmin();
        $body = getJsonBody();

        $status = cleanString($body['status'] ?? 'new', 20);
        $notes = cleanRichText($body['admin_notes'] ?? '', 1000);

        EnquiryModel::updateStatus($type, $id, $status, $notes);
        jsonResponse(['success' => true, 'message' => 'Enquiry updated.']);
    }

    public static function exportEnquiriesCsv(): never
    {
        Security::requireAdmin();
        $type = cleanString($_GET['type'] ?? 'all', 30);
        $status = cleanString($_GET['status'] ?? 'all', 30);
        $rows = EnquiryModel::listUnified($type, $status);

        header('Content-Type: text/csv; charset=utf-8');
        header('Content-Disposition: attachment; filename="walzade-enquiries-' . date('Ymd-His') . '.csv"');
        header('Cache-Control: no-store, no-cache');

        $out = fopen('php://output', 'wb');
        fwrite($out, "\xEF\xBB\xBF");
        fputcsv($out, [
            'Category',
            'Reference Number',
            'Customer Name',
            'Mobile Number',
            'Email',
            'Plan / Topic',
            'Plan Price (INR)',
            'Goal / Subject',
            'Preferred Time',
            'Wants Visit',
            'Message / Notes',
            'Status',
            'Admin Notes',
            'Submitted At',
        ]);

        $safeCell = static function ($val): string {
            $s = (string) ($val ?? '');
            if ($s !== '' && in_array($s[0], ['=', '+', '-', '@'], true)) {
                return "'" . $s;
            }
            return $s;
        };

        foreach ($rows as $r) {
            fputcsv($out, [
                $safeCell($r['enquiry_category']),
                $safeCell($r['reference_number']),
                $safeCell($r['customer_name']),
                $safeCell($r['mobile_number']),
                $safeCell($r['email']),
                $safeCell($r['plan_name_snapshot']),
                $r['plan_price_snapshot'] !== null ? (string) $r['plan_price_snapshot'] : '',
                $safeCell($r['fitness_goal']),
                $safeCell($r['preferred_time']),
                $r['wants_gym_visit'] === null ? '' : ((int) $r['wants_gym_visit'] === 1 ? 'Yes' : 'No'),
                $safeCell($r['details']),
                $safeCell($r['status']),
                $safeCell($r['admin_notes']),
                $safeCell($r['created_at']),
            ]);
        }

        fclose($out);
        exit;
    }

    // -------------------------------------------------------------------------
    // C. Workout Categories & Exercises
    // -------------------------------------------------------------------------
    public static function workoutsList(): never
    {
        Security::requireAdmin();
        jsonResponse(['success' => true, 'data' => SiteContentModel::getWorkoutsWithExercises(false)]);
    }

    public static function updateWorkoutCategory(int $id): never
    {
        Security::verifyCsrf();
        Security::requireAdmin();
        $body = getJsonBody();

        $pdo = Database::connection();
        $stmt = $pdo->prepare(
            'UPDATE workout_categories SET name = ?, subtitle = ?, description = ?, illustration_url = ?, accent_color = ?, is_active = ? WHERE id = ?'
        );
        $stmt->execute([
            cleanString($body['name'] ?? '', 120),
            cleanString($body['subtitle'] ?? '', 255),
            cleanRichText($body['description'] ?? '', 1500),
            cleanUrl($body['illustration_url'] ?? '', 500),
            cleanString($body['accent_color'] ?? '#F04438', 20),
            isset($body['is_active']) ? (!empty($body['is_active']) ? 1 : 0) : 1,
            $id,
        ]);

        jsonResponse(['success' => true, 'message' => 'Workout category updated.', 'data' => SiteContentModel::getWorkoutsWithExercises(false)]);
    }

    public static function createExercise(): never
    {
        Security::verifyCsrf();
        Security::requireAdmin();
        $body = getJsonBody();

        $catId = (int) ($body['category_id'] ?? 0);
        $name = cleanString($body['name'] ?? '', 160);
        if ($catId <= 0 || $name === '') {
            jsonResponse(['success' => false, 'message' => 'Workout category and exercise name are required.'], 422);
        }

        $steps = is_array($body['instructions'] ?? null)
            ? array_values(array_filter(array_map(fn($s) => cleanRichText((string) $s, 500), $body['instructions'])))
            : [];

        $diff = in_array($body['difficulty'] ?? '', ['Beginner', 'Intermediate', 'All Levels'], true)
            ? $body['difficulty']
            : 'Beginner';

        $pdo = Database::connection();
        $stmt = $pdo->prepare(
            'INSERT INTO exercises
             (category_id, name, slug, target_muscle, equipment_required, difficulty, image_url, instructions_json, posture_cues, common_mistakes, beginner_guidance, suggested_sets, suggested_reps, rest_interval, display_order, is_active)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
        );
        $stmt->execute([
            $catId,
            $name,
            slugify($name) . '-' . bin2hex(random_bytes(2)),
            cleanString($body['target_muscle'] ?? '', 160),
            cleanString($body['equipment_required'] ?? '', 160),
            $diff,
            cleanUrl($body['image_url'] ?? '', 500),
            json_encode($steps, JSON_UNESCAPED_UNICODE),
            cleanRichText($body['posture_cues'] ?? '', 1000),
            cleanRichText($body['common_mistakes'] ?? '', 1000),
            cleanRichText($body['beginner_guidance'] ?? '', 1000),
            cleanString($body['suggested_sets'] ?? '3 Sets', 60),
            cleanString($body['suggested_reps'] ?? '10–12 Reps', 60),
            cleanString($body['rest_interval'] ?? '60–90 sec', 60),
            max(1, (int) ($body['display_order'] ?? 10)),
            isset($body['is_active']) ? (!empty($body['is_active']) ? 1 : 0) : 1,
        ]);

        jsonResponse(['success' => true, 'message' => 'Exercise added.', 'data' => SiteContentModel::getWorkoutsWithExercises(false)], 201);
    }

    public static function updateExercise(int $id): never
    {
        Security::verifyCsrf();
        Security::requireAdmin();
        $body = getJsonBody();

        $catId = (int) ($body['category_id'] ?? 0);
        $name = cleanString($body['name'] ?? '', 160);
        if ($catId <= 0 || $name === '') {
            jsonResponse(['success' => false, 'message' => 'Category and exercise name are required.'], 422);
        }

        $steps = is_array($body['instructions'] ?? null)
            ? array_values(array_filter(array_map(fn($s) => cleanRichText((string) $s, 500), $body['instructions'])))
            : [];

        $diff = in_array($body['difficulty'] ?? '', ['Beginner', 'Intermediate', 'All Levels'], true)
            ? $body['difficulty']
            : 'Beginner';

        $pdo = Database::connection();
        $stmt = $pdo->prepare(
            'UPDATE exercises SET
                category_id = ?, name = ?, target_muscle = ?, equipment_required = ?, difficulty = ?,
                image_url = ?, instructions_json = ?, posture_cues = ?, common_mistakes = ?, beginner_guidance = ?,
                suggested_sets = ?, suggested_reps = ?, rest_interval = ?, display_order = ?, is_active = ?
             WHERE id = ?'
        );
        $stmt->execute([
            $catId,
            $name,
            cleanString($body['target_muscle'] ?? '', 160),
            cleanString($body['equipment_required'] ?? '', 160),
            $diff,
            cleanUrl($body['image_url'] ?? '', 500),
            json_encode($steps, JSON_UNESCAPED_UNICODE),
            cleanRichText($body['posture_cues'] ?? '', 1000),
            cleanRichText($body['common_mistakes'] ?? '', 1000),
            cleanRichText($body['beginner_guidance'] ?? '', 1000),
            cleanString($body['suggested_sets'] ?? '3 Sets', 60),
            cleanString($body['suggested_reps'] ?? '10–12 Reps', 60),
            cleanString($body['rest_interval'] ?? '60–90 sec', 60),
            max(1, (int) ($body['display_order'] ?? 1)),
            isset($body['is_active']) ? (!empty($body['is_active']) ? 1 : 0) : 1,
            $id,
        ]);

        jsonResponse(['success' => true, 'message' => 'Exercise updated.', 'data' => SiteContentModel::getWorkoutsWithExercises(false)]);
    }

    public static function deleteExercise(int $id): never
    {
        Security::verifyCsrf();
        Security::requireAdmin();
        $pdo = Database::connection();
        $stmt = $pdo->prepare('DELETE FROM exercises WHERE id = ?');
        $stmt->execute([$id]);
        jsonResponse(['success' => true, 'message' => 'Exercise deleted.', 'data' => SiteContentModel::getWorkoutsWithExercises(false)]);
    }

    // -------------------------------------------------------------------------
    // D. Nutrition Articles
    // -------------------------------------------------------------------------
    public static function nutritionList(): never
    {
        Security::requireAdmin();
        jsonResponse(['success' => true, 'data' => SiteContentModel::getNutritionArticles(false)]);
    }

    public static function createNutrition(): never
    {
        Security::verifyCsrf();
        Security::requireAdmin();
        $body = getJsonBody();

        $allowedCats = ['Protein', 'Creatine', 'Pre-workout', 'Post-workout', 'General Nutrition'];
        $cat = in_array($body['category'] ?? '', $allowedCats, true) ? $body['category'] : 'General Nutrition';
        $title = cleanString($body['title'] ?? '', 180);
        if ($title === '') {
            jsonResponse(['success' => false, 'message' => 'Article title is required.'], 422);
        }

        $sections = is_array($body['sections'] ?? null) ? $body['sections'] : [];
        $keyPoints = is_array($body['key_points'] ?? null) ? $body['key_points'] : [];
        $faq = is_array($body['faq'] ?? null) ? $body['faq'] : [];

        $pdo = Database::connection();
        $stmt = $pdo->prepare(
            'INSERT INTO nutrition_articles (slug, category, title, summary, content_sections_json, key_points_json, faq_json, image_url, is_published, display_order)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
        );
        $stmt->execute([
            slugify($title) . '-' . bin2hex(random_bytes(2)),
            $cat,
            $title,
            cleanRichText($body['summary'] ?? '', 400),
            json_encode($sections, JSON_UNESCAPED_UNICODE),
            json_encode($keyPoints, JSON_UNESCAPED_UNICODE),
            json_encode($faq, JSON_UNESCAPED_UNICODE),
            cleanUrl($body['image_url'] ?? '', 500),
            isset($body['is_published']) ? (!empty($body['is_published']) ? 1 : 0) : 1,
            max(1, (int) ($body['display_order'] ?? 6)),
        ]);

        jsonResponse(['success' => true, 'message' => 'Nutrition article created.', 'data' => SiteContentModel::getNutritionArticles(false)], 201);
    }

    public static function updateNutrition(int $id): never
    {
        Security::verifyCsrf();
        Security::requireAdmin();
        $body = getJsonBody();

        $allowedCats = ['Protein', 'Creatine', 'Pre-workout', 'Post-workout', 'General Nutrition'];
        $cat = in_array($body['category'] ?? '', $allowedCats, true) ? $body['category'] : 'General Nutrition';
        $title = cleanString($body['title'] ?? '', 180);
        if ($title === '') {
            jsonResponse(['success' => false, 'message' => 'Article title is required.'], 422);
        }

        $sections = is_array($body['sections'] ?? null) ? $body['sections'] : [];
        $keyPoints = is_array($body['key_points'] ?? null) ? $body['key_points'] : [];
        $faq = is_array($body['faq'] ?? null) ? $body['faq'] : [];

        $pdo = Database::connection();
        $stmt = $pdo->prepare(
            'UPDATE nutrition_articles SET category = ?, title = ?, summary = ?, content_sections_json = ?, key_points_json = ?, faq_json = ?, image_url = ?, is_published = ?, display_order = ?
             WHERE id = ?'
        );
        $stmt->execute([
            $cat,
            $title,
            cleanRichText($body['summary'] ?? '', 400),
            json_encode($sections, JSON_UNESCAPED_UNICODE),
            json_encode($keyPoints, JSON_UNESCAPED_UNICODE),
            json_encode($faq, JSON_UNESCAPED_UNICODE),
            cleanUrl($body['image_url'] ?? '', 500),
            !empty($body['is_published']) ? 1 : 0,
            max(1, (int) ($body['display_order'] ?? 1)),
            $id,
        ]);

        jsonResponse(['success' => true, 'message' => 'Nutrition article updated.', 'data' => SiteContentModel::getNutritionArticles(false)]);
    }

    public static function deleteNutrition(int $id): never
    {
        Security::verifyCsrf();
        Security::requireAdmin();
        $pdo = Database::connection();
        $stmt = $pdo->prepare('DELETE FROM nutrition_articles WHERE id = ?');
        $stmt->execute([$id]);
        jsonResponse(['success' => true, 'message' => 'Article removed.', 'data' => SiteContentModel::getNutritionArticles(false)]);
    }

    // -------------------------------------------------------------------------
    // E1. Equipment Categories & Items
    // -------------------------------------------------------------------------
    public static function equipmentList(): never
    {
        Security::requireAdmin();
        jsonResponse(['success' => true, 'data' => SiteContentModel::getEquipmentWithItems(false)]);
    }

    public static function updateEquipmentCategory(int $id): never
    {
        Security::verifyCsrf();
        Security::requireAdmin();
        $body = getJsonBody();

        $name = cleanString($body['name'] ?? '', 120);
        if ($name === '') {
            jsonResponse(['success' => false, 'message' => 'Equipment category name is required.'], 422);
        }

        $pdo = Database::connection();
        $stmt = $pdo->prepare(
            'UPDATE equipment_categories SET name = ?, subtitle = ?, description = ?, image_url = ?, accent_color = ?, is_active = ? WHERE id = ?'
        );
        $stmt->execute([
            $name,
            cleanString($body['subtitle'] ?? '', 255),
            cleanRichText($body['description'] ?? '', 1500),
            cleanUrl($body['image_url'] ?? '', 500),
            cleanString($body['accent_color'] ?? '#EF4444', 20),
            isset($body['is_active']) ? (!empty($body['is_active']) ? 1 : 0) : 1,
            $id,
        ]);

        jsonResponse(['success' => true, 'message' => 'Equipment category updated.', 'data' => SiteContentModel::getEquipmentWithItems(false)]);
    }

    public static function createEquipmentItem(): never
    {
        Security::verifyCsrf();
        Security::requireAdmin();
        $body = getJsonBody();

        $catId = (int) ($body['category_id'] ?? 0);
        $name = cleanString($body['name'] ?? '', 160);
        if ($catId <= 0 || $name === '') {
            jsonResponse(['success' => false, 'message' => 'Equipment category and item name are required.'], 422);
        }

        $pdo = Database::connection();
        $stmt = $pdo->prepare(
            'INSERT INTO equipment_items (category_id, name, slug, target_area, description, image_url, is_verified, display_order, is_active)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
        );
        $stmt->execute([
            $catId,
            $name,
            slugify($name) . '-' . bin2hex(random_bytes(2)),
            cleanString($body['target_area'] ?? '', 160),
            cleanRichText($body['description'] ?? '', 1200),
            cleanUrl($body['image_url'] ?? '', 500),
            !empty($body['is_verified']) ? 1 : 0,
            max(1, (int) ($body['display_order'] ?? 1)),
            isset($body['is_active']) ? (!empty($body['is_active']) ? 1 : 0) : 1,
        ]);

        jsonResponse(['success' => true, 'message' => 'Equipment item added.', 'data' => SiteContentModel::getEquipmentWithItems(false)], 201);
    }

    public static function updateEquipmentItem(int $id): never
    {
        Security::verifyCsrf();
        Security::requireAdmin();
        $body = getJsonBody();

        $catId = (int) ($body['category_id'] ?? 0);
        $name = cleanString($body['name'] ?? '', 160);
        if ($catId <= 0 || $name === '') {
            jsonResponse(['success' => false, 'message' => 'Category and equipment name are required.'], 422);
        }

        $pdo = Database::connection();
        $stmt = $pdo->prepare(
            'UPDATE equipment_items SET category_id = ?, name = ?, target_area = ?, description = ?, image_url = ?, is_verified = ?, display_order = ?, is_active = ?
             WHERE id = ?'
        );
        $stmt->execute([
            $catId,
            $name,
            cleanString($body['target_area'] ?? '', 160),
            cleanRichText($body['description'] ?? '', 1200),
            cleanUrl($body['image_url'] ?? '', 500),
            !empty($body['is_verified']) ? 1 : 0,
            max(1, (int) ($body['display_order'] ?? 1)),
            isset($body['is_active']) ? (!empty($body['is_active']) ? 1 : 0) : 1,
            $id,
        ]);

        jsonResponse(['success' => true, 'message' => 'Equipment item updated.', 'data' => SiteContentModel::getEquipmentWithItems(false)]);
    }

    public static function deleteEquipmentItem(int $id): never
    {
        Security::verifyCsrf();
        Security::requireAdmin();
        $pdo = Database::connection();
        $stmt = $pdo->prepare('DELETE FROM equipment_items WHERE id = ?');
        $stmt->execute([$id]);
        jsonResponse(['success' => true, 'message' => 'Equipment item removed.', 'data' => SiteContentModel::getEquipmentWithItems(false)]);
    }

    // -------------------------------------------------------------------------
    // E2. Fitness Programs
    // -------------------------------------------------------------------------
    public static function programsList(): never
    {
        Security::requireAdmin();
        jsonResponse(['success' => true, 'data' => SiteContentModel::getPrograms(false)]);
    }

    public static function createProgram(): never
    {
        Security::verifyCsrf();
        Security::requireAdmin();
        $body = getJsonBody();

        $title = cleanString($body['title'] ?? '', 160);
        if ($title === '') {
            jsonResponse(['success' => false, 'message' => 'Program title is required.'], 422);
        }

        $relCats = is_array($body['relevant_categories'] ?? null)
            ? array_values(array_map(fn($c) => cleanString((string) $c, 80), $body['relevant_categories']))
            : [];

        $pdo = Database::connection();
        $stmt = $pdo->prepare(
            'INSERT INTO fitness_programs (slug, title, tagline, introduction, target_audience, training_focus, relevant_categories_json, coaching_approach, educational_note, image_url, accent_color, display_order, is_active)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
        );
        $stmt->execute([
            slugify($title) . '-' . bin2hex(random_bytes(2)),
            $title,
            cleanString($body['tagline'] ?? '', 255),
            cleanRichText($body['introduction'] ?? '', 1500),
            cleanString($body['target_audience'] ?? '', 400),
            cleanRichText($body['training_focus'] ?? '', 1000),
            json_encode($relCats, JSON_UNESCAPED_UNICODE),
            cleanRichText($body['coaching_approach'] ?? '', 1000),
            cleanString($body['educational_note'] ?? '', 500),
            cleanUrl($body['image_url'] ?? '', 500),
            cleanString($body['accent_color'] ?? '#EF4444', 20),
            max(1, (int) ($body['display_order'] ?? 1)),
            isset($body['is_active']) ? (!empty($body['is_active']) ? 1 : 0) : 1,
        ]);

        jsonResponse(['success' => true, 'message' => 'Fitness program created.', 'data' => SiteContentModel::getPrograms(false)], 201);
    }

    public static function updateProgram(int $id): never
    {
        Security::verifyCsrf();
        Security::requireAdmin();
        $body = getJsonBody();

        $title = cleanString($body['title'] ?? '', 160);
        if ($title === '') {
            jsonResponse(['success' => false, 'message' => 'Program title is required.'], 422);
        }

        $relCats = is_array($body['relevant_categories'] ?? null)
            ? array_values(array_map(fn($c) => cleanString((string) $c, 80), $body['relevant_categories']))
            : [];

        $pdo = Database::connection();
        $stmt = $pdo->prepare(
            'UPDATE fitness_programs SET title = ?, tagline = ?, introduction = ?, target_audience = ?, training_focus = ?, relevant_categories_json = ?, coaching_approach = ?, educational_note = ?, image_url = ?, accent_color = ?, display_order = ?, is_active = ?
             WHERE id = ?'
        );
        $stmt->execute([
            $title,
            cleanString($body['tagline'] ?? '', 255),
            cleanRichText($body['introduction'] ?? '', 1500),
            cleanString($body['target_audience'] ?? '', 400),
            cleanRichText($body['training_focus'] ?? '', 1000),
            json_encode($relCats, JSON_UNESCAPED_UNICODE),
            cleanRichText($body['coaching_approach'] ?? '', 1000),
            cleanString($body['educational_note'] ?? '', 500),
            cleanUrl($body['image_url'] ?? '', 500),
            cleanString($body['accent_color'] ?? '#EF4444', 20),
            max(1, (int) ($body['display_order'] ?? 1)),
            isset($body['is_active']) ? (!empty($body['is_active']) ? 1 : 0) : 1,
            $id,
        ]);

        jsonResponse(['success' => true, 'message' => 'Fitness program updated.', 'data' => SiteContentModel::getPrograms(false)]);
    }

    public static function deleteProgram(int $id): never
    {
        Security::verifyCsrf();
        Security::requireAdmin();
        $pdo = Database::connection();
        $stmt = $pdo->prepare('DELETE FROM fitness_programs WHERE id = ?');
        $stmt->execute([$id]);
        jsonResponse(['success' => true, 'message' => 'Program removed.', 'data' => SiteContentModel::getPrograms(false)]);
    }

    // -------------------------------------------------------------------------
    // E3. Sports Nutrition Supplement Products (Educational Showcase Only)
    // -------------------------------------------------------------------------
    public static function supplementsList(): never
    {
        Security::requireAdmin();
        jsonResponse(['success' => true, 'data' => SiteContentModel::getSupplements(false)]);
    }

    public static function createSupplement(): never
    {
        Security::verifyCsrf();
        Security::requireAdmin();
        $body = getJsonBody();

        $allowedCats = ['Protein Supplements', 'Creatine', 'Pre-workout', 'Post-workout', 'Other Sports Nutrition'];
        $cat = in_array($body['category'] ?? '', $allowedCats, true) ? $body['category'] : 'Other Sports Nutrition';
        $name = cleanString($body['name'] ?? '', 180);
        if ($name === '') {
            jsonResponse(['success' => false, 'message' => 'Product name is required.'], 422);
        }

        $pdo = Database::connection();
        $stmt = $pdo->prepare(
            'INSERT INTO supplement_products (slug, category, name, general_purpose, description, usage_notes, image_url, is_stock_confirmed, display_order, is_published)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
        );
        $stmt->execute([
            slugify($name) . '-' . bin2hex(random_bytes(2)),
            $cat,
            $name,
            cleanString($body['general_purpose'] ?? '', 255),
            cleanRichText($body['description'] ?? '', 1200),
            cleanRichText($body['usage_notes'] ?? '', 1000),
            cleanUrl($body['image_url'] ?? '', 500),
            !empty($body['is_stock_confirmed']) ? 1 : 0,
            max(1, (int) ($body['display_order'] ?? 1)),
            isset($body['is_published']) ? (!empty($body['is_published']) ? 1 : 0) : 1,
        ]);

        jsonResponse(['success' => true, 'message' => 'Supplement showcase item added.', 'data' => SiteContentModel::getSupplements(false)], 201);
    }

    public static function updateSupplement(int $id): never
    {
        Security::verifyCsrf();
        Security::requireAdmin();
        $body = getJsonBody();

        $allowedCats = ['Protein Supplements', 'Creatine', 'Pre-workout', 'Post-workout', 'Other Sports Nutrition'];
        $cat = in_array($body['category'] ?? '', $allowedCats, true) ? $body['category'] : 'Other Sports Nutrition';
        $name = cleanString($body['name'] ?? '', 180);
        if ($name === '') {
            jsonResponse(['success' => false, 'message' => 'Product name is required.'], 422);
        }

        $pdo = Database::connection();
        $stmt = $pdo->prepare(
            'UPDATE supplement_products SET category = ?, name = ?, general_purpose = ?, description = ?, usage_notes = ?, image_url = ?, is_stock_confirmed = ?, display_order = ?, is_published = ?
             WHERE id = ?'
        );
        $stmt->execute([
            $cat,
            $name,
            cleanString($body['general_purpose'] ?? '', 255),
            cleanRichText($body['description'] ?? '', 1200),
            cleanRichText($body['usage_notes'] ?? '', 1000),
            cleanUrl($body['image_url'] ?? '', 500),
            !empty($body['is_stock_confirmed']) ? 1 : 0,
            max(1, (int) ($body['display_order'] ?? 1)),
            !empty($body['is_published']) ? 1 : 0,
            $id,
        ]);

        jsonResponse(['success' => true, 'message' => 'Supplement showcase item updated.', 'data' => SiteContentModel::getSupplements(false)]);
    }

    public static function deleteSupplement(int $id): never
    {
        Security::verifyCsrf();
        Security::requireAdmin();
        $pdo = Database::connection();
        $stmt = $pdo->prepare('DELETE FROM supplement_products WHERE id = ?');
        $stmt->execute([$id]);
        jsonResponse(['success' => true, 'message' => 'Supplement item removed.', 'data' => SiteContentModel::getSupplements(false)]);
    }

    // -------------------------------------------------------------------------
    // E4. Photo Gallery
    // -------------------------------------------------------------------------
    public static function galleryList(): never
    {
        Security::requireAdmin();
        jsonResponse(['success' => true, 'data' => SiteContentModel::getGalleryPhotos(false)]);
    }

    public static function createGalleryPhoto(): never
    {
        Security::verifyCsrf();
        Security::requireAdmin();
        $body = getJsonBody();

        $title = cleanString($body['title'] ?? '', 180);
        $imageUrl = cleanUrl($body['image_url'] ?? '', 500);
        if ($title === '' || $imageUrl === '') {
            jsonResponse(['success' => false, 'message' => 'Photo title and image are required.'], 422);
        }

        $pdo = Database::connection();
        $stmt = $pdo->prepare(
            'INSERT INTO gallery_photos (title, category, caption, image_url, display_order, is_published) VALUES (?, ?, ?, ?, ?, ?)'
        );
        $stmt->execute([
            $title,
            cleanString($body['category'] ?? 'Club Facilities', 100),
            cleanString($body['caption'] ?? '', 400),
            $imageUrl,
            max(1, (int) ($body['display_order'] ?? 1)),
            isset($body['is_published']) ? (!empty($body['is_published']) ? 1 : 0) : 1,
        ]);

        jsonResponse(['success' => true, 'message' => 'Photo added to gallery.', 'data' => SiteContentModel::getGalleryPhotos(false)], 201);
    }

    public static function updateGalleryPhoto(int $id): never
    {
        Security::verifyCsrf();
        Security::requireAdmin();
        $body = getJsonBody();

        $title = cleanString($body['title'] ?? '', 180);
        $imageUrl = cleanUrl($body['image_url'] ?? '', 500);
        if ($title === '' || $imageUrl === '') {
            jsonResponse(['success' => false, 'message' => 'Photo title and image are required.'], 422);
        }

        $pdo = Database::connection();
        $stmt = $pdo->prepare(
            'UPDATE gallery_photos SET title = ?, category = ?, caption = ?, image_url = ?, display_order = ?, is_published = ? WHERE id = ?'
        );
        $stmt->execute([
            $title,
            cleanString($body['category'] ?? 'Club Facilities', 100),
            cleanString($body['caption'] ?? '', 400),
            $imageUrl,
            max(1, (int) ($body['display_order'] ?? 1)),
            !empty($body['is_published']) ? 1 : 0,
            $id,
        ]);

        jsonResponse(['success' => true, 'message' => 'Gallery photo updated.', 'data' => SiteContentModel::getGalleryPhotos(false)]);
    }

    public static function deleteGalleryPhoto(int $id): never
    {
        Security::verifyCsrf();
        Security::requireAdmin();
        $pdo = Database::connection();
        $stmt = $pdo->prepare('DELETE FROM gallery_photos WHERE id = ?');
        $stmt->execute([$id]);
        jsonResponse(['success' => true, 'message' => 'Gallery photo removed.', 'data' => SiteContentModel::getGalleryPhotos(false)]);
    }

    // -------------------------------------------------------------------------
    // F. Training Videos (Maximum 4 Slots)
    // -------------------------------------------------------------------------
    public static function videosList(): never
    {
        Security::requireAdmin();
        jsonResponse(['success' => true, 'data' => SiteContentModel::getVideos(false)]);
    }

    public static function updateVideoSlot(int $slot): never
    {
        Security::verifyCsrf();
        Security::requireAdmin();
        if ($slot < 1 || $slot > 4) {
            jsonResponse(['success' => false, 'message' => 'Only video slots 1 to 4 are permitted.'], 422);
        }

        $body = getJsonBody();
        $title = cleanString($body['title'] ?? '', 180);
        $category = cleanString($body['category'] ?? 'General Fitness', 100);
        $description = cleanRichText($body['description'] ?? '', 1000);
        $thumbnailUrl = cleanUrl($body['thumbnail_url'] ?? '', 500);
        $videoUrl = array_key_exists('video_url', $body) ? cleanUrl((string) $body['video_url'], 500) : null;
        $publish = !empty($body['is_published']) ? 1 : 0;

        $pdo = Database::connection();
        $curStmt = $pdo->prepare('SELECT video_url FROM training_videos WHERE slot_number = ? LIMIT 1');
        $curStmt->execute([$slot]);
        $existing = $curStmt->fetch();

        $finalVideoUrl = $videoUrl !== null ? ($videoUrl !== '' ? $videoUrl : null) : ($existing['video_url'] ?? null);
        if ($publish === 1 && empty($finalVideoUrl)) {
            $publish = 0; // Cannot publish empty video slot
        }

        $stmt = $pdo->prepare(
            'UPDATE training_videos SET title = ?, category = ?, description = ?, thumbnail_url = ?, video_url = ?, is_published = ?
             WHERE slot_number = ?'
        );
        $stmt->execute([
            $title,
            $category,
            $description,
            $thumbnailUrl,
            $finalVideoUrl,
            $publish,
            $slot,
        ]);

        jsonResponse(['success' => true, 'message' => "Slot {$slot} metadata updated.", 'data' => SiteContentModel::getVideos(false)]);
    }

    public static function uploadVideoToSlot(int $slot): never
    {
        Security::verifyCsrf();
        Security::requireAdmin();
        if ($slot < 1 || $slot > 4) {
            jsonResponse(['success' => false, 'message' => 'Only video slots 1 to 4 are permitted.'], 422);
        }

        $pdo = Database::connection();
        $curStmt = $pdo->prepare('SELECT * FROM training_videos WHERE slot_number = ? LIMIT 1');
        $curStmt->execute([$slot]);
        $slotRow = $curStmt->fetch();

        if (!$slotRow) {
            jsonResponse(['success' => false, 'message' => 'Video slot not found.'], 404);
        }

        $newVideoInfo = null;
        $newThumbInfo = null;

        if (!empty($_FILES['video']) && ($_FILES['video']['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_NO_FILE) {
            $maxVidBytes = Env::int('MAX_VIDEO_UPLOAD_BYTES', 104857600);
            $newVideoInfo = handleVideoUpload($_FILES['video'], $maxVidBytes);
        }

        if (!empty($_FILES['thumbnail']) && ($_FILES['thumbnail']['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_NO_FILE) {
            $maxImgBytes = Env::int('MAX_IMAGE_UPLOAD_BYTES', 5242880);
            $newThumbInfo = handleImageUpload($_FILES['thumbnail'], $maxImgBytes);
        }

        $title = cleanString($_POST['title'] ?? $slotRow['title'], 180);
        $category = cleanString($_POST['category'] ?? $slotRow['category'], 100);
        $description = cleanRichText($_POST['description'] ?? $slotRow['description'], 1000);
        $isPublished = isset($_POST['is_published']) ? (!empty($_POST['is_published']) && $_POST['is_published'] !== '0' ? 1 : 0) : (int) $slotRow['is_published'];

        $videoUrl = $newVideoInfo ? $newVideoInfo['file_path'] : $slotRow['video_url'];
        $mimeType = $newVideoInfo ? $newVideoInfo['mime_type'] : $slotRow['mime_type'];
        $fileSize = $newVideoInfo ? $newVideoInfo['file_size_bytes'] : $slotRow['file_size_bytes'];
        $thumbUrl = $newThumbInfo ? $newThumbInfo['file_path'] : ($slotRow['thumbnail_url'] ?? '');

        if ($isPublished === 1 && empty($videoUrl)) {
            $isPublished = 0;
        }

        $pdo->beginTransaction();
        try {
            $upd = $pdo->prepare(
                'UPDATE training_videos SET title = ?, category = ?, description = ?, video_url = ?, thumbnail_url = ?, mime_type = ?, file_size_bytes = ?, is_published = ?
                 WHERE slot_number = ?'
            );
            $upd->execute([
                $title,
                $category,
                $description,
                $videoUrl,
                $thumbUrl,
                $mimeType,
                $fileSize,
                $isPublished,
                $slot,
            ]);

            if ($newVideoInfo) {
                $m = $pdo->prepare('INSERT INTO media_assets (file_name, original_name, file_path, mime_type, file_size_bytes, asset_type, section_tag, alt_text) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
                $m->execute([$newVideoInfo['file_name'], $newVideoInfo['original_name'], $newVideoInfo['file_path'], $newVideoInfo['mime_type'], $newVideoInfo['file_size_bytes'], 'video', 'training_videos', $title]);
                if (!empty($slotRow['video_url'])) {
                    safeDeleteLocalUpload($slotRow['video_url']);
                }
            }

            if ($newThumbInfo) {
                $m = $pdo->prepare('INSERT INTO media_assets (file_name, original_name, file_path, mime_type, file_size_bytes, asset_type, section_tag, alt_text) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
                $m->execute([$newThumbInfo['file_name'], $newThumbInfo['original_name'], $newThumbInfo['file_path'], $newThumbInfo['mime_type'], $newThumbInfo['file_size_bytes'], 'image', 'video_thumbnails', $title]);
            }

            $pdo->commit();
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) {
                $pdo->rollBack();
            }
            throw $e;
        }

        jsonResponse(['success' => true, 'message' => "Slot {$slot} updated successfully.", 'data' => SiteContentModel::getVideos(false)]);
    }

    public static function deleteVideoFromSlot(int $slot): never
    {
        Security::verifyCsrf();
        Security::requireAdmin();
        if ($slot < 1 || $slot > 4) {
            jsonResponse(['success' => false, 'message' => 'Invalid video slot.'], 422);
        }

        $pdo = Database::connection();
        $stmt = $pdo->prepare('SELECT video_url FROM training_videos WHERE slot_number = ? LIMIT 1');
        $stmt->execute([$slot]);
        $row = $stmt->fetch();

        if ($row && !empty($row['video_url'])) {
            safeDeleteLocalUpload($row['video_url']);
        }

        $upd = $pdo->prepare('UPDATE training_videos SET video_url = NULL, mime_type = NULL, file_size_bytes = NULL, is_published = 0 WHERE slot_number = ?');
        $upd->execute([$slot]);

        jsonResponse(['success' => true, 'message' => "Video cleared from slot {$slot}.", 'data' => SiteContentModel::getVideos(false)]);
    }

    // -------------------------------------------------------------------------
    // G. Coaches Management
    // -------------------------------------------------------------------------
    public static function coachesList(): never
    {
        Security::requireAdmin();
        jsonResponse(['success' => true, 'data' => SiteContentModel::getCoaches(false)]);
    }

    public static function createCoach(): never
    {
        Security::verifyCsrf();
        Security::requireAdmin();
        $body = getJsonBody();

        $pdo = Database::connection();
        $count = (int) $pdo->query('SELECT COUNT(*) FROM coaches')->fetchColumn();
        if ($count >= 6) {
            jsonResponse(['success' => false, 'message' => 'Maximum of 6 coach profiles supported (5 coaches + 1 senior coach).'], 422);
        }

        $name = cleanString($body['name'] ?? '', 120);
        $designation = cleanString($body['designation'] ?? 'Fitness Coach', 120);
        if ($name === '') {
            jsonResponse(['success' => false, 'message' => 'Coach name is required.'], 422);
        }

        $stmt = $pdo->prepare(
            'INSERT INTO coaches (name, designation, is_senior, experience, specialization, bio, photo_url, display_order, is_published)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
        );
        $stmt->execute([
            $name,
            $designation,
            !empty($body['is_senior']) ? 1 : 0,
            cleanString($body['experience'] ?? '', 120),
            cleanString($body['specialization'] ?? '', 255),
            cleanRichText($body['bio'] ?? '', 1000),
            cleanUrl($body['photo_url'] ?? '', 500),
            max(1, (int) ($body['display_order'] ?? ($count + 1))),
            isset($body['is_published']) ? (!empty($body['is_published']) ? 1 : 0) : 1,
        ]);

        jsonResponse(['success' => true, 'message' => 'Coach profile added.', 'data' => SiteContentModel::getCoaches(false)], 201);
    }

    public static function updateCoach(int $id): never
    {
        Security::verifyCsrf();
        Security::requireAdmin();
        $body = getJsonBody();

        $name = cleanString($body['name'] ?? '', 120);
        if ($name === '') {
            jsonResponse(['success' => false, 'message' => 'Coach name is required.'], 422);
        }

        $pdo = Database::connection();
        $stmt = $pdo->prepare(
            'UPDATE coaches SET name = ?, designation = ?, is_senior = ?, experience = ?, specialization = ?, bio = ?, photo_url = ?, display_order = ?, is_published = ?
             WHERE id = ?'
        );
        $stmt->execute([
            $name,
            cleanString($body['designation'] ?? 'Fitness Coach', 120),
            !empty($body['is_senior']) ? 1 : 0,
            cleanString($body['experience'] ?? '', 120),
            cleanString($body['specialization'] ?? '', 255),
            cleanRichText($body['bio'] ?? '', 1000),
            cleanUrl($body['photo_url'] ?? '', 500),
            max(1, (int) ($body['display_order'] ?? 1)),
            !empty($body['is_published']) ? 1 : 0,
            $id,
        ]);

        jsonResponse(['success' => true, 'message' => 'Coach profile updated.', 'data' => SiteContentModel::getCoaches(false)]);
    }

    public static function deleteCoach(int $id): never
    {
        Security::verifyCsrf();
        Security::requireAdmin();
        $pdo = Database::connection();
        $stmt = $pdo->prepare('DELETE FROM coaches WHERE id = ?');
        $stmt->execute([$id]);
        jsonResponse(['success' => true, 'message' => 'Coach profile deleted.', 'data' => SiteContentModel::getCoaches(false)]);
    }

    // -------------------------------------------------------------------------
    // I. Media Library Management
    // -------------------------------------------------------------------------
    public static function mediaList(): never
    {
        Security::requireAdmin();
        jsonResponse(['success' => true, 'data' => SiteContentModel::getMediaAssets()]);
    }

    public static function uploadMedia(): never
    {
        Security::verifyCsrf();
        Security::requireAdmin();

        if (empty($_FILES['file'])) {
            jsonResponse(['success' => false, 'message' => 'No file uploaded.'], 422);
        }

        $maxImgBytes = Env::int('MAX_IMAGE_UPLOAD_BYTES', 5242880);
        $uploaded = handleImageUpload($_FILES['file'], $maxImgBytes);
        $sectionTag = cleanString($_POST['section_tag'] ?? 'general', 80);
        $altText = cleanString($_POST['alt_text'] ?? $uploaded['original_name'], 255);

        $pdo = Database::connection();
        $stmt = $pdo->prepare(
            'INSERT INTO media_assets (file_name, original_name, file_path, mime_type, file_size_bytes, asset_type, section_tag, alt_text)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
        );
        $stmt->execute([
            $uploaded['file_name'],
            $uploaded['original_name'],
            $uploaded['file_path'],
            $uploaded['mime_type'],
            $uploaded['file_size_bytes'],
            'image',
            $sectionTag,
            $altText,
        ]);

        jsonResponse([
            'success' => true,
            'message' => 'Image uploaded.',
            'asset' => [
                'id' => (int) $pdo->lastInsertId(),
                ...$uploaded,
                'section_tag' => $sectionTag,
                'alt_text' => $altText,
            ],
            'data' => SiteContentModel::getMediaAssets(),
        ], 201);
    }

    public static function deleteMedia(int $id): never
    {
        Security::verifyCsrf();
        Security::requireAdmin();

        $pdo = Database::connection();
        $stmt = $pdo->prepare('SELECT file_path FROM media_assets WHERE id = ? LIMIT 1');
        $stmt->execute([$id]);
        $row = $stmt->fetch();

        if ($row) {
            safeDeleteLocalUpload($row['file_path']);
            $del = $pdo->prepare('DELETE FROM media_assets WHERE id = ?');
            $del->execute([$id]);
        }

        jsonResponse(['success' => true, 'message' => 'Asset deleted.', 'data' => SiteContentModel::getMediaAssets()]);
    }
}
