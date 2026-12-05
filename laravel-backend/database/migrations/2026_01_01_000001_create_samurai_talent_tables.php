<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // 1. Users (Apprentice/Trainee = 'student', Employer = 'instructor', Admin = 'admin')
        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->string('user_code')->unique()->nullable(); // e.g. USR-2026-101 / EMP-2026-014
            $table->string('name');
            $table->string('email')->unique();
            $table->string('password');
            $table->enum('role', ['student', 'instructor', 'admin'])->default('student');
            $table->enum('learner_type', ['Company Employee', 'Normal Learner'])->default('Normal Learner');
            $table->string('department')->nullable();
            $table->string('role_title')->nullable();
            $table->string('avatar_url')->nullable();
            $table->enum('status', ['Active', 'Restricted', 'Suspended'])->default('Active');
            $table->json('restrictions')->nullable(); // e.g. ["Block PDF & Manual Downloads", "Block Content Posting"]
            $table->text('admin_note')->nullable();
            $table->rememberToken();
            $table->timestamps();
        });

        // 2. Learner Profiles (ProfileView.jsx & LearnersDirectoryView.jsx)
        Schema::create('learner_profiles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('headline')->nullable();
            $table->text('bio')->nullable();
            $table->string('location')->nullable();
            $table->string('track')->nullable();
            $table->string('jis_level')->default('JIS Level 1 Trainee');
            $table->decimal('jis_score', 5, 2)->default(0);
            $table->decimal('lab_hours', 6, 1)->default(0);
            $table->boolean('endorsed')->default(false);
            $table->json('skills')->nullable();
            $table->json('interests')->nullable();
            $table->json('certifications')->nullable();
            $table->json('education')->nullable();
            $table->json('experiences')->nullable();
            $table->timestamps();
        });

        // 3. Courses (CoursesSection, ManageCoursesView, MyLearningView)
        Schema::create('courses', function (Blueprint $table) {
            $table->id();
            $table->foreignId('creator_id')->constrained('users')->cascadeOnDelete();
            $table->string('title');
            $table->string('category');
            $table->enum('audience', ['all', 'employee'])->default('all');
            $table->enum('status', ['Draft', 'Published'])->default('Draft');
            $table->integer('total_modules')->default(1);
            $table->integer('capstones_count')->default(1);
            $table->decimal('rating', 3, 2)->default(0);
            $table->integer('reviews_count')->default(0);
            $table->timestamps();
        });

        // 4. Course Materials & Employer Content Submissions (courseContentService, AdminContentView)
        Schema::create('course_materials', function (Blueprint $table) {
            $table->id();
            $table->foreignId('course_id')->constrained()->cascadeOnDelete();
            $table->foreignId('submitted_by')->nullable()->constrained('users')->nullOnDelete();
            $table->enum('type', ['video', 'pdf', 'text', 'assignment']);
            $table->string('title');
            $table->string('duration')->nullable();
            $table->string('read_time')->nullable();
            $table->string('file_name')->nullable();
            $table->string('file_size')->nullable();
            $table->string('video_url')->nullable();
            $table->string('badge')->nullable();
            $table->text('description')->nullable();
            $table->longText('content')->nullable();
            $table->enum('audience', ['all', 'employee'])->default('all');
            $table->enum('approval_status', ['Pending', 'Approved', 'Rejected'])->default('Approved');
            $table->timestamps();
        });

        // 5. Employer-Managed Learner Course & Content Permissions (ManageLearnersView.jsx)
        Schema::create('employer_learner_access', function (Blueprint $table) {
            $table->id();
            $table->foreignId('employer_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('learner_id')->constrained('users')->cascadeOnDelete();
            $table->json('allowed_course_ids')->nullable();
            $table->json('allowed_content_types')->nullable(); // ["video","pdf","text","assignment"]
            $table->timestamps();
        });

        // 6. Course Invitations (ManageCoursesView, LiveWorkshopsView, ManageLearnersView)
        Schema::create('invitations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('employer_id')->constrained('users')->cascadeOnDelete();
            $table->string('invitee_email');
            $table->enum('target_type', ['Course', 'Lab', 'Workshop']);
            $table->string('target_title');
            $table->enum('status', ['Pending', 'Accepted'])->default('Pending');
            $table->timestamps();
        });

        // 7. Live Workshops (LiveWorkshopsView.jsx)
        Schema::create('live_workshops', function (Blueprint $table) {
            $table->id();
            $table->foreignId('host_id')->constrained('users')->cascadeOnDelete();
            $table->string('title');
            $table->string('cohort')->nullable();
            $table->string('track');
            $table->string('schedule_time');
            $table->enum('audience', ['all', 'employee'])->default('all');
            $table->enum('status', ['Upcoming', 'Live', 'Completed'])->default('Upcoming');
            $table->text('description')->nullable();
            $table->integer('registered_count')->default(0);
            $table->timestamps();
        });

        // 8. Assignments & Submissions (AssignmentsView, InspectionsGradingView)
        Schema::create('assignments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('course_id')->constrained()->cascadeOnDelete();
            $table->string('title');
            $table->string('due_date')->nullable();
            $table->string('jis_standard')->nullable();
            $table->text('description')->nullable();
            $table->json('required_artifacts')->nullable();
            $table->timestamps();
        });

        Schema::create('assignment_submissions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('assignment_id')->constrained()->cascadeOnDelete();
            $table->foreignId('learner_id')->constrained('users')->cascadeOnDelete();
            $table->json('submitted_files')->nullable();
            $table->text('learner_notes')->nullable();
            $table->enum('status', ['Pending', 'Passed', 'Revision Needed'])->default('Pending');
            $table->string('grade')->nullable();
            $table->text('inspector_feedback')->nullable();
            $table->timestamps();
        });

        // 9. Certificates & Admin Endorsement Approvals (CertificatesView, CertificateApprovalsView, AdminIssueCertificatesView)
        Schema::create('certificates', function (Blueprint $table) {
            $table->id();
            $table->string('certificate_code')->unique(); // ST-CERT-2026-8849
            $table->foreignId('learner_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('issued_to_name');
            $table->string('course_title');
            $table->string('jis_standard')->nullable();
            $table->string('workshop_hours')->default('96 Workshop Hours');
            $table->string('issued_by')->default('Admin Curriculum Board');
            $table->string('completion_date');
            $table->enum('approval_status', ['Pending', 'Approved', 'Rejected'])->default('Approved');
            $table->text('endorsement_note')->nullable();
            $table->timestamps();
        });

        // 10. Hexagonal Course Completion Badges (badgesService.js, HexBadge.jsx)
        Schema::create('learner_badges', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('badge_key'); // bdg-auto, bdg-hvac, bdg-weld, bdg-elec
            $table->string('title');
            $table->string('course_type');
            $table->string('color')->default('#304FE8');
            $table->string('bg')->default('#EEF2FF');
            $table->string('border')->default('rgba(48, 79, 232, 0.25)');
            $table->string('awarded_at');
            $table->timestamps();
        });

        // 11. Learning History Telemetry Logs (LearningHistoryView.jsx)
        Schema::create('learning_history_logs', function (Blueprint $table) {
            $table->id();
            $table->string('record_code')->unique(); // LH-2026-9481
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('title');
            $table->string('course_title');
            $table->string('trade');
            $table->enum('type', ['lab', 'theory', 'exam', 'cert']);
            $table->string('duration');
            $table->decimal('hours_logged', 5, 2)->default(0);
            $table->string('score')->nullable();
            $table->string('grade')->nullable();
            $table->string('instructor_name')->nullable();
            $table->string('jis_standard')->nullable();
            $table->text('telemetry')->nullable();
            $table->text('instructor_notes')->nullable();
            $table->timestamps();
        });

        // 12. Job Posts & Applications (jobsService, AdminJobsView, JobsView)
        Schema::create('job_posts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('posted_by')->constrained('users')->cascadeOnDelete();
            $table->string('title');
            $table->string('company');
            $table->string('initials', 4)->nullable();
            $table->string('brand_color', 20)->default('#304FE8');
            $table->string('location');
            $table->enum('job_type', ['Full Time', 'Contractual', 'Part Time', 'Hourly'])->default('Full Time');
            $table->string('salary')->nullable();
            $table->text('description')->nullable();
            $table->json('requirements')->nullable();
            $table->json('benefits')->nullable();
            $table->enum('status', ['Pending', 'Approved', 'Rejected'])->default('Pending');
            $table->timestamps();
        });

        Schema::create('job_applications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('job_post_id')->constrained()->cascadeOnDelete();
            $table->foreignId('learner_id')->constrained('users')->cascadeOnDelete();
            $table->enum('status', ['Applied', 'Shortlisted', 'Rejected'])->default('Applied');
            $table->timestamps();
        });

        // 13. Two-Way Messaging (messagesService, EmployerMessagesView, LearnerMessagesView)
        Schema::create('message_threads', function (Blueprint $table) {
            $table->id();
            $table->foreignId('employer_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('learner_id')->constrained('users')->cascadeOnDelete();
            $table->boolean('employer_unread')->default(false);
            $table->boolean('learner_unread')->default(false);
            $table->timestamps();
        });

        Schema::create('messages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('thread_id')->constrained('message_threads')->cascadeOnDelete();
            $table->foreignId('sender_id')->constrained('users')->cascadeOnDelete();
            $table->enum('sender_role', ['employer', 'learner']);
            $table->text('body');
            $table->timestamps();
        });

        // 14. Notifications (NotificationsView.jsx)
        Schema::create('notifications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('title');
            $table->text('message');
            $table->string('target_tab')->nullable();
            $table->boolean('is_read')->default(false);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('notifications');
        Schema::dropIfExists('messages');
        Schema::dropIfExists('message_threads');
        Schema::dropIfExists('job_applications');
        Schema::dropIfExists('job_posts');
        Schema::dropIfExists('learning_history_logs');
        Schema::dropIfExists('learner_badges');
        Schema::dropIfExists('certificates');
        Schema::dropIfExists('assignment_submissions');
        Schema::dropIfExists('assignments');
        Schema::dropIfExists('live_workshops');
        Schema::dropIfExists('invitations');
        Schema::dropIfExists('employer_learner_access');
        Schema::dropIfExists('course_materials');
        Schema::dropIfExists('courses');
        Schema::dropIfExists('learner_profiles');
        Schema::dropIfExists('users');
    }
};
