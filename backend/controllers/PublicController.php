<?php
/**
 * Public API Controller
 */

declare(strict_types=1);

require_once __DIR__ . '/../config/helpers.php';
require_once __DIR__ . '/../models/SiteContentModel.php';
require_once __DIR__ . '/../models/EnquiryModel.php';

final class PublicController
{
    public static function bootstrap(): never
    {
        jsonResponse([
            'success' => true,
            'data' => [
                'settings' => SiteContentModel::getSettings(),
                'plans' => SiteContentModel::getPlans(true),
                'programs' => SiteContentModel::getPrograms(true),
                'equipment_categories' => SiteContentModel::getEquipmentWithItems(true),
                'workout_categories' => SiteContentModel::getWorkoutsWithExercises(true),
                'supplements' => SiteContentModel::getSupplements(true),
                'nutrition_articles' => SiteContentModel::getNutritionArticles(true),
                'videos' => SiteContentModel::getVideos(true),
                'gallery_photos' => SiteContentModel::getGalleryPhotos(true),
                'coaches' => SiteContentModel::getCoaches(true),
            ],
        ]);
    }

    public static function submitMembershipEnquiry(): never
    {
        $body = getJsonBody();

        // Honeypot spam trap
        if (trim((string) ($body['website'] ?? '')) !== '') {
            jsonResponse(['success' => false, 'message' => 'Submission rejected.'], 400);
        }

        $name = cleanString($body['customer_name'] ?? '', 120);
        $mobile = cleanString($body['mobile_number'] ?? '', 30);
        $planId = (int) ($body['plan_id'] ?? 0);
        $goal = cleanString($body['fitness_goal'] ?? 'General Fitness', 120);
        $preferredTime = cleanString($body['preferred_time'] ?? 'Flexible', 80);
        $wantsVisit = !empty($body['wants_gym_visit']);
        $notes = cleanRichText($body['notes'] ?? '', 600);

        if (mb_strlen($name, 'UTF-8') < 2) {
            jsonResponse(['success' => false, 'message' => 'Please enter your full name.'], 422);
        }
        if (!validatePhoneNumber($mobile)) {
            jsonResponse(['success' => false, 'message' => 'Please provide a valid 10-digit mobile number.'], 422);
        }
        if ($planId <= 0) {
            jsonResponse(['success' => false, 'message' => 'Please select a valid membership plan.'], 422);
        }

        $created = EnquiryModel::createMembershipEnquiry([
            'plan_id' => $planId,
            'customer_name' => $name,
            'mobile_number' => $mobile,
            'fitness_goal' => $goal,
            'preferred_time' => $preferredTime,
            'wants_gym_visit' => $wantsVisit,
            'notes' => $notes,
        ]);

        jsonResponse([
            'success' => true,
            'message' => 'Membership enquiry submitted successfully.',
            'data' => $created,
        ], 201);
    }

    public static function submitContactEnquiry(): never
    {
        $body = getJsonBody();

        if (trim((string) ($body['website'] ?? '')) !== '') {
            jsonResponse(['success' => false, 'message' => 'Submission rejected.'], 400);
        }

        $name = cleanString($body['customer_name'] ?? '', 120);
        $mobile = cleanString($body['mobile_number'] ?? '', 30);
        $email = cleanString($body['email'] ?? '', 180);
        $type = cleanString($body['enquiry_type'] ?? 'General Enquiry', 80);
        $subject = cleanString($body['subject'] ?? '', 180);
        $message = cleanRichText($body['message'] ?? '', 1500);

        if (mb_strlen($name, 'UTF-8') < 2) {
            jsonResponse(['success' => false, 'message' => 'Please enter your name.'], 422);
        }
        if (!validatePhoneNumber($mobile)) {
            jsonResponse(['success' => false, 'message' => 'Please enter a valid 10-digit mobile number.'], 422);
        }
        if ($email !== '' && filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
            jsonResponse(['success' => false, 'message' => 'Please provide a valid email address.'], 422);
        }
        if (mb_strlen($message, 'UTF-8') < 5) {
            jsonResponse(['success' => false, 'message' => 'Please enter a short message (at least 5 characters).'], 422);
        }

        $created = EnquiryModel::createContactEnquiry([
            'customer_name' => $name,
            'mobile_number' => $mobile,
            'email' => $email,
            'enquiry_type' => $type,
            'subject' => $subject,
            'message' => $message,
        ]);

        jsonResponse([
            'success' => true,
            'message' => 'Enquiry submitted successfully.',
            'data' => $created,
        ], 201);
    }
}
