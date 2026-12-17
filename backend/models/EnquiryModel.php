<?php
/**
 * Enquiry Model — Membership Enquiries, Contact Enquiries, Stats, CSV Export
 */

declare(strict_types=1);

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/helpers.php';

final class EnquiryModel
{
    public static function createMembershipEnquiry(array $data): array
    {
        $pdo = Database::connection();
        $pdo->beginTransaction();

        try {
            $planId = (int) ($data['plan_id'] ?? 0);
            $stmt = $pdo->prepare('SELECT id, name, price_inr FROM membership_plans WHERE id = ? AND is_active = 1 LIMIT 1');
            $stmt->execute([$planId]);
            $plan = $stmt->fetch();

            if (!$plan) {
                throw new RuntimeException('Selected membership plan is unavailable.');
            }

            $ref = generateReferenceNumber('M');
            $ins = $pdo->prepare(
                'INSERT INTO membership_enquiries
                 (reference_number, plan_id, plan_name_snapshot, plan_price_snapshot, customer_name, mobile_number, fitness_goal, preferred_time, wants_gym_visit, notes, status, ip_address)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
            );
            $ins->execute([
                $ref,
                (int) $plan['id'],
                (string) $plan['name'],
                (float) $plan['price_inr'],
                $data['customer_name'],
                $data['mobile_number'],
                $data['fitness_goal'],
                $data['preferred_time'],
                (int) ($data['wants_gym_visit'] ? 1 : 0),
                $data['notes'] !== '' ? $data['notes'] : null,
                'new',
                getClientIp(),
            ]);

            $id = (int) $pdo->lastInsertId();
            $pdo->commit();

            return [
                'id' => $id,
                'reference_number' => $ref,
                'plan_name_snapshot' => (string) $plan['name'],
                'plan_price_snapshot' => (float) $plan['price_inr'],
                'customer_name' => $data['customer_name'],
                'status' => 'new',
            ];
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) {
                $pdo->rollBack();
            }
            throw $e;
        }
    }

    public static function createContactEnquiry(array $data): array
    {
        $pdo = Database::connection();
        $ref = generateReferenceNumber('C');

        $stmt = $pdo->prepare(
            'INSERT INTO contact_enquiries
             (reference_number, customer_name, mobile_number, email, enquiry_type, subject, message, status, ip_address)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
        );
        $stmt->execute([
            $ref,
            $data['customer_name'],
            $data['mobile_number'],
            $data['email'] !== '' ? $data['email'] : null,
            $data['enquiry_type'],
            $data['subject'] !== '' ? $data['subject'] : null,
            $data['message'],
            'new',
            getClientIp(),
        ]);

        return [
            'id' => (int) $pdo->lastInsertId(),
            'reference_number' => $ref,
            'customer_name' => $data['customer_name'],
            'status' => 'new',
        ];
    }

    public static function listUnified(string $typeFilter = 'all', string $statusFilter = 'all'): array
    {
        $pdo = Database::connection();
        $rows = [];

        $allowedStatus = ['new', 'contacted', 'resolved'];
        $hasStatus = in_array($statusFilter, $allowedStatus, true);

        if ($typeFilter === 'all' || $typeFilter === 'membership') {
            $sql = "SELECT id, 'membership' AS enquiry_category, reference_number, customer_name, mobile_number,
                           NULL AS email, plan_name_snapshot, plan_price_snapshot, fitness_goal, preferred_time,
                           wants_gym_visit, notes AS details, status, admin_notes, created_at, updated_at
                    FROM membership_enquiries";
            $params = [];
            if ($hasStatus) {
                $sql .= ' WHERE status = ?';
                $params[] = $statusFilter;
            }
            $sql .= ' ORDER BY created_at DESC';
            $stmt = $pdo->prepare($sql);
            $stmt->execute($params);
            $rows = array_merge($rows, $stmt->fetchAll());
        }

        if ($typeFilter === 'all' || $typeFilter === 'contact') {
            $sql = "SELECT id, 'contact' AS enquiry_category, reference_number, customer_name, mobile_number,
                           email, enquiry_type AS plan_name_snapshot, NULL AS plan_price_snapshot, subject AS fitness_goal,
                           NULL AS preferred_time, NULL AS wants_gym_visit, message AS details, status, admin_notes,
                           created_at, updated_at
                    FROM contact_enquiries";
            $params = [];
            if ($hasStatus) {
                $sql .= ' WHERE status = ?';
                $params[] = $statusFilter;
            }
            $sql .= ' ORDER BY created_at DESC';
            $stmt = $pdo->prepare($sql);
            $stmt->execute($params);
            $rows = array_merge($rows, $stmt->fetchAll());
        }

        usort($rows, static fn(array $a, array $b) => strcmp((string) $b['created_at'], (string) $a['created_at']));
        return $rows;
    }

    public static function updateStatus(string $type, int $id, string $status, string $adminNotes): bool
    {
        if (!in_array($status, ['new', 'contacted', 'resolved'], true)) {
            throw new RuntimeException('Invalid enquiry status.');
        }

        $table = match ($type) {
            'membership' => 'membership_enquiries',
            'contact' => 'contact_enquiries',
            default => throw new RuntimeException('Unknown enquiry type.'),
        };

        $pdo = Database::connection();
        $stmt = $pdo->prepare("UPDATE {$table} SET status = ?, admin_notes = ? WHERE id = ?");
        $stmt->execute([$status, $adminNotes !== '' ? $adminNotes : null, $id]);
        return $stmt->rowCount() > 0;
    }

    public static function getDashboardStats(): array
    {
        $pdo = Database::connection();

        $mTotal = (int) $pdo->query('SELECT COUNT(*) FROM membership_enquiries')->fetchColumn();
        $mNew = (int) $pdo->query("SELECT COUNT(*) FROM membership_enquiries WHERE status = 'new'")->fetchColumn();
        $cTotal = (int) $pdo->query('SELECT COUNT(*) FROM contact_enquiries')->fetchColumn();
        $cNew = (int) $pdo->query("SELECT COUNT(*) FROM contact_enquiries WHERE status = 'new'")->fetchColumn();

        $publishedVideos = (int) $pdo->query(
            "SELECT COUNT(*) FROM training_videos WHERE is_published = 1 AND video_url IS NOT NULL AND video_url != ''"
        )->fetchColumn();

        $activePlans = (int) $pdo->query('SELECT COUNT(*) FROM membership_plans WHERE is_active = 1')->fetchColumn();
        $activeExercises = (int) $pdo->query('SELECT COUNT(*) FROM exercises WHERE is_active = 1')->fetchColumn();
        $activeEquipment = (int) $pdo->query('SELECT COUNT(*) FROM equipment_items WHERE is_active = 1')->fetchColumn();
        $activePrograms = (int) $pdo->query('SELECT COUNT(*) FROM fitness_programs WHERE is_active = 1')->fetchColumn();
        $publishedSupplements = (int) $pdo->query('SELECT COUNT(*) FROM supplement_products WHERE is_published = 1')->fetchColumn();
        $publishedNutrition = (int) $pdo->query('SELECT COUNT(*) FROM nutrition_articles WHERE is_published = 1')->fetchColumn();
        $publishedGallery = (int) $pdo->query('SELECT COUNT(*) FROM gallery_photos WHERE is_published = 1')->fetchColumn();
        $publishedCoaches = (int) $pdo->query('SELECT COUNT(*) FROM coaches WHERE is_published = 1')->fetchColumn();

        $recent = array_slice(self::listUnified('all', 'all'), 0, 8);

        return [
            'counts' => [
                'total_enquiries' => $mTotal + $cTotal,
                'new_enquiries' => $mNew + $cNew,
                'membership_enquiries' => $mTotal,
                'contact_enquiries' => $cTotal,
                'published_videos' => $publishedVideos,
                'active_plans' => $activePlans,
                'active_exercises' => $activeExercises,
                'active_equipment' => $activeEquipment,
                'active_programs' => $activePrograms,
                'published_supplements' => $publishedSupplements,
                'published_nutrition' => $publishedNutrition,
                'published_gallery' => $publishedGallery,
                'published_coaches' => $publishedCoaches,
            ],
            'recent_submissions' => $recent,
        ];
    }
}
