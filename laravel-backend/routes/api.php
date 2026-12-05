<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\PublicCourseController;
use App\Http\Controllers\Api\LearnerController;
use App\Http\Controllers\Api\EmployerController;
use App\Http\Controllers\Api\AdminController;
use App\Http\Controllers\Api\MessageController;
use App\Http\Controllers\Api\NotificationController;

/*
|--------------------------------------------------------------------------
| Samurai Talent API Routes (Laravel 11 / Sanctum)
|--------------------------------------------------------------------------
| Roles stored in users.role:
|   - 'student'    => Apprentice / Trainee (Learner Portal)
|   - 'instructor' => Employer (Employer Portal)
|   - 'admin'      => Admin (Admin Portal)
*/

// =========================================================================
// 1. PUBLIC & AUTHENTICATION ROUTES
// =========================================================================
Route::prefix('auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);

    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/me', [AuthController::class, 'me']);
        Route::post('/logout', [AuthController::class, 'logout']);
    });
});

Route::get('/courses', [PublicCourseController::class, 'index']);
Route::get('/courses/{course}', [PublicCourseController::class, 'show']);

// =========================================================================
// 2. AUTHENTICATED ROUTES (ALL ROLES)
// =========================================================================
Route::middleware('auth:sanctum')->group(function () {

    // Shared Two-Way Messaging (Employer <-> Learner)
    Route::prefix('messages')->group(function () {
        Route::get('/threads', [MessageController::class, 'threads']);
        Route::post('/send', [MessageController::class, 'send']);
        Route::patch('/threads/{thread}/read', [MessageController::class, 'markRead']);
    });

    // Shared Notifications
    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::patch('/notifications/{notification}/read', [NotificationController::class, 'markRead']);

    // =====================================================================
    // 3. LEARNER PORTAL ROUTES (role:student)
    // =====================================================================
    Route::prefix('learner')->middleware('role:student')->group(function () {
        Route::get('/dashboard', [LearnerController::class, 'dashboard']);

        // Courses & Learning Materials
        Route::get('/courses', [LearnerController::class, 'myCourses']);
        Route::post('/courses/{course}/enroll', [LearnerController::class, 'enroll']);
        Route::post('/materials/{material}/complete', [LearnerController::class, 'completeMaterial']);

        // Assignments & Practical Submissions
        Route::get('/assignments', [LearnerController::class, 'assignments']);
        Route::post('/assignments/{assignment}/submit', [LearnerController::class, 'submitAssignment']);

        // Certificates, Hex Badges & Learning History
        Route::get('/certificates', [LearnerController::class, 'certificates']);
        Route::get('/badges', [LearnerController::class, 'badges']);
        Route::get('/history', [LearnerController::class, 'history']);

        // Approved Live Jobs Board
        Route::get('/jobs', [LearnerController::class, 'jobs']);
        Route::post('/jobs/{job}/apply', [LearnerController::class, 'applyJob']);

        // Profile
        Route::get('/profile', [LearnerController::class, 'getProfile']);
        Route::put('/profile', [LearnerController::class, 'updateProfile']);
    });

    // =====================================================================
    // 4. EMPLOYER PORTAL ROUTES (role:instructor)
    // =====================================================================
    Route::prefix('employer')->middleware('role:instructor')->group(function () {
        // Courses, Labs & Content (supports audience: 'all' | 'employee')
        Route::get('/courses', [EmployerController::class, 'courses']);
        Route::post('/courses', [EmployerController::class, 'storeCourse']);
        Route::patch('/courses/{course}/publish', [EmployerController::class, 'togglePublish']);
        Route::post('/courses/{course}/materials', [EmployerController::class, 'addMaterial']);
        Route::delete('/courses/{course}/materials/{material}', [EmployerController::class, 'deleteMaterial']);
        Route::post('/courses/{course}/invite', [EmployerController::class, 'inviteToCourse']);

        // Live Workshops (supports audience: 'all' | 'employee' + invites)
        Route::get('/workshops', [EmployerController::class, 'workshops']);
        Route::post('/workshops', [EmployerController::class, 'storeWorkshop']);
        Route::post('/workshops/{workshop}/invite', [EmployerController::class, 'inviteToWorkshop']);

        // Assignments & Grading Queue
        Route::get('/submissions', [EmployerController::class, 'submissions']);
        Route::post('/submissions/{submission}/grade', [EmployerController::class, 'gradeSubmission']);

        // Students & Apprentices Roster (supports learner_type filter)
        Route::get('/apprentices', [EmployerController::class, 'apprentices']);
        Route::patch('/apprentices/{user}/endorse', [EmployerController::class, 'toggleEndorse']);

        // Learners Directory (Card Profiles + Earned Hex Badges)
        Route::get('/learners-directory', [EmployerController::class, 'learnersDirectory']);

        // Manage Learners (Company Employee / Learner Access Control)
        Route::get('/managed-learners', [EmployerController::class, 'managedLearners']);
        Route::post('/managed-learners', [EmployerController::class, 'addManagedLearner']);
        Route::patch('/managed-learners/{user}/access', [EmployerController::class, 'updateLearnerAccess']);
        Route::delete('/managed-learners/{user}', [EmployerController::class, 'removeManagedLearner']);

        // Employer Job Posts (created with status = 'Pending' for Admin approval)
        Route::get('/jobs', [EmployerController::class, 'jobs']);
        Route::post('/jobs', [EmployerController::class, 'postJob']);
        Route::delete('/jobs/{job}', [EmployerController::class, 'deleteJob']);
    });

    // =====================================================================
    // 5. ADMIN PORTAL ROUTES (role:admin)
    // =====================================================================
    Route::prefix('admin')->middleware('role:admin')->group(function () {
        Route::get('/dashboard', [AdminController::class, 'dashboard']);

        // Manual User Access Control (Add, Remove, Restrict)
        Route::get('/users', [AdminController::class, 'users']);
        Route::post('/users', [AdminController::class, 'storeUser']);
        Route::patch('/users/{user}/restrict', [AdminController::class, 'restrictUser']);
        Route::delete('/users/{user}', [AdminController::class, 'destroyUser']);

        // Endorsed Certificate Approvals & Direct Issuing for Admin Courses
        Route::get('/certificates/approvals', [AdminController::class, 'certificateApprovals']);
        Route::patch('/certificates/approvals/{certificateApproval}', [AdminController::class, 'updateCertificateApproval']);
        Route::post('/certificates/issue', [AdminController::class, 'issueCertificate']);
        Route::delete('/certificates/{certificate}', [AdminController::class, 'revokeCertificate']);

        // Content Approvals (Employer-submitted) & Admin Content Upload
        Route::get('/content/submissions', [AdminController::class, 'contentSubmissions']);
        Route::patch('/content/submissions/{submission}', [AdminController::class, 'reviewContentSubmission']);
        Route::get('/content/materials', [AdminController::class, 'allMaterials']);
        Route::post('/content/materials', [AdminController::class, 'uploadMaterial']);
        Route::delete('/content/materials/{material}', [AdminController::class, 'deleteMaterial']);

        // Job Post Approvals (Employer-submitted) & Admin Job Upload
        Route::get('/jobs/approvals', [AdminController::class, 'jobApprovals']);
        Route::patch('/jobs/{job}/status', [AdminController::class, 'updateJobStatus']);
        Route::post('/jobs', [AdminController::class, 'uploadJob']);
        Route::delete('/jobs/{job}', [AdminController::class, 'deleteJob']);
    });
});
