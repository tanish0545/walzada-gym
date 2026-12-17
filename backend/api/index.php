<?php
/**
 * REST API Front Controller
 * Routes /api/* requests to Public, Auth, and Admin controllers.
 */

declare(strict_types=1);

require_once __DIR__ . '/../config/env.php';
require_once __DIR__ . '/../config/helpers.php';
require_once __DIR__ . '/../middleware/Security.php';
require_once __DIR__ . '/../controllers/PublicController.php';
require_once __DIR__ . '/../controllers/AuthController.php';
require_once __DIR__ . '/../controllers/AdminController.php';

Env::load();
Security::applyCors();

$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
$uriPath = (string) parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);

// Normalize base path whether served at /api/... or /backend/api/...
$apiPos = strpos($uriPath, '/api');
$route = $apiPos !== false ? substr($uriPath, $apiPos + 4) : $uriPath;
$route = '/' . trim($route, '/');

try {
    // Public Routes
    if ($method === 'GET' && $route === '/public/bootstrap') {
        PublicController::bootstrap();
    }
    if ($method === 'GET' && $route === '/health') {
        Database::connection()->query('SELECT 1');
        jsonResponse(['success' => true, 'status' => 'healthy']);
    }
    if ($method === 'POST' && $route === '/enquiries/membership') {
        PublicController::submitMembershipEnquiry();
    }
    if ($method === 'POST' && $route === '/enquiries/contact') {
        PublicController::submitContactEnquiry();
    }

    // Admin Auth Routes
    if ($method === 'GET' && $route === '/admin/me') {
        AuthController::me();
    }
    if ($method === 'POST' && $route === '/admin/login') {
        AuthController::login();
    }
    if ($method === 'POST' && $route === '/admin/logout') {
        AuthController::logout();
    }
    if ($method === 'POST' && $route === '/admin/change-password') {
        AuthController::changePassword();
    }

    // Admin Overview & Settings
    if ($method === 'GET' && $route === '/admin/dashboard') {
        AdminController::dashboard();
    }
    if ($method === 'PUT' && $route === '/admin/settings') {
        AdminController::updateSettings();
    }

    // Membership Plans CRUD
    if ($method === 'GET' && $route === '/admin/plans') {
        AdminController::plansList();
    }
    if ($method === 'POST' && $route === '/admin/plans') {
        AdminController::createPlan();
    }
    if ($method === 'PUT' && preg_match('#^/admin/plans/(\d+)$#', $route, $m)) {
        AdminController::updatePlan((int) $m[1]);
    }
    if ($method === 'DELETE' && preg_match('#^/admin/plans/(\d+)$#', $route, $m)) {
        AdminController::deletePlan((int) $m[1]);
    }

    // Enquiries Management
    if ($method === 'GET' && $route === '/admin/enquiries') {
        AdminController::enquiriesList();
    }
    if ($method === 'GET' && $route === '/admin/enquiries/export') {
        AdminController::exportEnquiriesCsv();
    }
    if ($method === 'PUT' && preg_match('#^/admin/enquiries/(membership|contact)/(\d+)$#', $route, $m)) {
        AdminController::updateEnquiry($m[1], (int) $m[2]);
    }

    // Workouts & Exercises
    if ($method === 'GET' && $route === '/admin/workouts') {
        AdminController::workoutsList();
    }
    if ($method === 'PUT' && preg_match('#^/admin/workout-categories/(\d+)$#', $route, $m)) {
        AdminController::updateWorkoutCategory((int) $m[1]);
    }
    if ($method === 'POST' && $route === '/admin/exercises') {
        AdminController::createExercise();
    }
    if ($method === 'PUT' && preg_match('#^/admin/exercises/(\d+)$#', $route, $m)) {
        AdminController::updateExercise((int) $m[1]);
    }
    if ($method === 'DELETE' && preg_match('#^/admin/exercises/(\d+)$#', $route, $m)) {
        AdminController::deleteExercise((int) $m[1]);
    }

    // Nutrition Articles
    if ($method === 'GET' && $route === '/admin/nutrition') {
        AdminController::nutritionList();
    }
    if ($method === 'POST' && $route === '/admin/nutrition') {
        AdminController::createNutrition();
    }
    if ($method === 'PUT' && preg_match('#^/admin/nutrition/(\d+)$#', $route, $m)) {
        AdminController::updateNutrition((int) $m[1]);
    }
    if ($method === 'DELETE' && preg_match('#^/admin/nutrition/(\d+)$#', $route, $m)) {
        AdminController::deleteNutrition((int) $m[1]);
    }

    // Equipment Categories & Items
    if ($method === 'GET' && $route === '/admin/equipment') {
        AdminController::equipmentList();
    }
    if ($method === 'PUT' && preg_match('#^/admin/equipment-categories/(\d+)$#', $route, $m)) {
        AdminController::updateEquipmentCategory((int) $m[1]);
    }
    if ($method === 'POST' && $route === '/admin/equipment') {
        AdminController::createEquipmentItem();
    }
    if ($method === 'PUT' && preg_match('#^/admin/equipment/(\d+)$#', $route, $m)) {
        AdminController::updateEquipmentItem((int) $m[1]);
    }
    if ($method === 'DELETE' && preg_match('#^/admin/equipment/(\d+)$#', $route, $m)) {
        AdminController::deleteEquipmentItem((int) $m[1]);
    }

    // Fitness Programs
    if ($method === 'GET' && $route === '/admin/programs') {
        AdminController::programsList();
    }
    if ($method === 'POST' && $route === '/admin/programs') {
        AdminController::createProgram();
    }
    if ($method === 'PUT' && preg_match('#^/admin/programs/(\d+)$#', $route, $m)) {
        AdminController::updateProgram((int) $m[1]);
    }
    if ($method === 'DELETE' && preg_match('#^/admin/programs/(\d+)$#', $route, $m)) {
        AdminController::deleteProgram((int) $m[1]);
    }

    // Supplement Products Showcase
    if ($method === 'GET' && $route === '/admin/supplements') {
        AdminController::supplementsList();
    }
    if ($method === 'POST' && $route === '/admin/supplements') {
        AdminController::createSupplement();
    }
    if ($method === 'PUT' && preg_match('#^/admin/supplements/(\d+)$#', $route, $m)) {
        AdminController::updateSupplement((int) $m[1]);
    }
    if ($method === 'DELETE' && preg_match('#^/admin/supplements/(\d+)$#', $route, $m)) {
        AdminController::deleteSupplement((int) $m[1]);
    }

    // Photo Gallery
    if ($method === 'GET' && $route === '/admin/gallery') {
        AdminController::galleryList();
    }
    if ($method === 'POST' && $route === '/admin/gallery') {
        AdminController::createGalleryPhoto();
    }
    if ($method === 'PUT' && preg_match('#^/admin/gallery/(\d+)$#', $route, $m)) {
        AdminController::updateGalleryPhoto((int) $m[1]);
    }
    if ($method === 'DELETE' && preg_match('#^/admin/gallery/(\d+)$#', $route, $m)) {
        AdminController::deleteGalleryPhoto((int) $m[1]);
    }

    // Training Videos (4 Slots)
    if ($method === 'GET' && $route === '/admin/videos') {
        AdminController::videosList();
    }
    if ($method === 'PUT' && preg_match('#^/admin/videos/(\d+)$#', $route, $m)) {
        AdminController::updateVideoSlot((int) $m[1]);
    }
    if ($method === 'POST' && preg_match('#^/admin/videos/(\d+)/upload$#', $route, $m)) {
        AdminController::uploadVideoToSlot((int) $m[1]);
    }
    if ($method === 'DELETE' && preg_match('#^/admin/videos/(\d+)$#', $route, $m)) {
        AdminController::deleteVideoFromSlot((int) $m[1]);
    }

    // Coaches
    if ($method === 'GET' && $route === '/admin/coaches') {
        AdminController::coachesList();
    }
    if ($method === 'POST' && $route === '/admin/coaches') {
        AdminController::createCoach();
    }
    if ($method === 'PUT' && preg_match('#^/admin/coaches/(\d+)$#', $route, $m)) {
        AdminController::updateCoach((int) $m[1]);
    }
    if ($method === 'DELETE' && preg_match('#^/admin/coaches/(\d+)$#', $route, $m)) {
        AdminController::deleteCoach((int) $m[1]);
    }

    // Media Assets
    if ($method === 'GET' && $route === '/admin/media') {
        AdminController::mediaList();
    }
    if ($method === 'POST' && $route === '/admin/media/upload') {
        AdminController::uploadMedia();
    }
    if ($method === 'DELETE' && preg_match('#^/admin/media/(\d+)$#', $route, $m)) {
        AdminController::deleteMedia((int) $m[1]);
    }

    jsonResponse(['success' => false, 'message' => 'API endpoint not found.'], 404);
} catch (RuntimeException $e) {
    jsonResponse(['success' => false, 'message' => $e->getMessage()], 400);
} catch (Throwable $e) {
    error_log('[Walzade API Error] ' . $e->getMessage());
    $msg = Env::get('APP_ENV') === 'local'
        ? 'Server error: ' . $e->getMessage()
        : 'An unexpected server error occurred.';
    jsonResponse(['success' => false, 'message' => $msg], 500);
}
