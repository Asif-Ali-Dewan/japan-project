# Samurai Talent — PHP / Laravel Backend Integration Guide

This document provides a complete, page-by-page and feature-by-feature technical blueprint for connecting the React frontend (`src/`) to a **PHP / Laravel 11 + Sanctum** backend.

---

## 1. Quick Setup for the Laravel Developer

1. **Create & Configure Laravel Project:**
   ```bash
   composer create-project laravel/laravel samurai-talent-api
   cd samurai-talent-api
   php artisan install:api
   ```
2. **Copy Provided Files:**
   - Copy `laravel-backend/database/migrations/2026_01_01_000001_create_samurai_talent_tables.php` into `database/migrations/`.
   - Copy `laravel-backend/routes/api.php` into `routes/api.php`.
3. **Run Migrations:**
   ```bash
   php artisan migrate
   ```
4. **Configure CORS (`config/cors.php`):**
   Allow requests from the Vite dev server (`http://localhost:3000`, `http://localhost:5173`) with `supports_credentials => true`.
5. **Connect Frontend (`.env`):**
   Copy `.env.example` to `.env` in `japan-project-main/` and set:
   ```env
   VITE_API_BASE_URL=http://127.0.0.1:8000/api
   VITE_USE_MOCK_DATA=false
   ```
   All HTTP calls in the frontend use `src/services/apiClient.js` (`apiClient` + `API_ROUTES`).

---

## 2. Authentication & Role System

| UI Role Name | Internal DB `users.role` | Portal Rendered | Onboarding Flow (`GetStartedModal.jsx`) |
| :--- | :--- | :--- | :--- |
| **Apprentice / Trainee** | `student` | `StudentPortal.jsx` | Step 1 (Role) → Step 2 (Target Track) → Step 3 (Credentials) |
| **Employer** | `instructor` | `InstructorPortal.jsx` | Step 1 (Role) → Step 3 (Credentials directly) |
| **Admin** | `admin` | `AdminPortal.jsx` | Step 1 (Role) → Step 3 (Credentials directly) |

### Endpoints:
- `POST /api/auth/register` — Creates user (`role`, `name`, `email`, `password`, optional `track`) + returns Sanctum token + user object.
- `POST /api/auth/login` — Validates credentials (checks `users.status !== 'Suspended'`) + returns Sanctum token + user object.
- `GET /api/auth/me` — Returns authenticated user, profile, and active restrictions.
- `POST /api/auth/logout` — Revokes current Sanctum token.

---

## 3. Page-by-Page & Feature Mapping

### A. Public Landing Page (`src/App.jsx`)
| Component | Purpose | Laravel Endpoint |
| :--- | :--- | :--- |
| `Hero.jsx`, `StatsSection.jsx`, `StepsSection.jsx`, `FeaturesSection.jsx`, `CurriculumSection.jsx` | Static marketing & JIS trade overview | None required (static) |
| `CoursesSection.jsx`, `CourseDetailModal.jsx` | Public course catalog & syllabus modal | `GET /api/courses`, `GET /api/courses/{id}` |

---

### B. Learner Portal (`src/components/dashboard/`)

| Sidebar Section & Page | Component | Key Features & Data | Laravel Endpoints |
| :--- | :--- | :--- | :--- |
| **Dashboard** | `DashboardHome.jsx` | KPI cards (active courses, completed, pending assessments, certificates), continue learning | `GET /api/learner/dashboard` |
| **Explore Courses** | `ExploreCoursesView.jsx` | Browse catalog, filter by trade, enroll in course | `GET /api/courses`, `POST /api/learner/courses/{id}/enroll` |
| **My learning** | `MyLearningView.jsx` | View enrolled courses, read modules/PDFs/briefings, mark lesson watched (awards Hex Badge in `badgesService`) | `GET /api/learner/courses`, `POST /api/learner/materials/{id}/complete` |
| **Assignments** | `AssignmentsView.jsx` | View practical lab assignments, upload evidence files, track grading status | `GET /api/learner/assignments`, `POST /api/learner/assignments/{id}/submit` |
| **Quizzes & Assessments** | `StudentPortal.jsx` (`quizzes`) | Competency checks & quiz attempts | `GET /api/learner/assignments?type=quiz` |
| **Certificates** | `CertificatesView.jsx` | View Admin-issued & approved certificates, printable PDF certificate | `GET /api/learner/certificates` |
| **Learning History** | `LearningHistoryView.jsx` | KPI cards, search, timeframe/category filters, Timeline & Table views, telemetry Audit Log modal, CSV export | `GET /api/learner/history` |
| **Jobs** | `JobsView.jsx` | View **only Admin-approved (`status = 'Approved'`)** live job posts, filter by type, apply/withdraw | `GET /api/learner/jobs`, `POST /api/learner/jobs/{id}/apply` |
| **Messages** | `LearnerMessagesView.jsx` | Receive messages from Employers and reply in real time | `GET /api/messages/threads`, `POST /api/messages/send`, `PATCH /api/messages/threads/{id}/read` |
| **Notifications** | `NotificationsView.jsx` | Unread alerts & quick navigation | `GET /api/notifications`, `PATCH /api/notifications/{id}/read` |
| **My Profile** | `ProfileView.jsx` + `HexBadge.jsx` | Displays **hexagonal course completion badges** directly under profile header, skills, certifications, education, experience | `GET /api/learner/profile`, `PUT /api/learner/profile`, `GET /api/learner/badges` |

---

### C. Employer Portal (`src/components/instructor/`)

| Sidebar Section & Page | Component | Key Features & Data | Laravel Endpoints |
| :--- | :--- | :--- | :--- |
| **Dashboard** | `InstructorHome.jsx` | Employer overview stats, quick actions | `GET /api/employer/courses`, `GET /api/employer/submissions` |
| **My Courses & Labs** | `ManageCoursesView.jsx` | Create courses, upload Video/PDF/Text content, set audience (`all` vs `employee`), filter by audience, invite employees | `GET/POST /api/employer/courses`, `POST /api/employer/courses/{id}/materials`, `POST /api/employer/courses/{id}/invite` |
| **Live Workshops** | `LiveWorkshopsView.jsx` | Schedule workshops with audience (`all` vs `employee`), filter by audience, invite employees | `GET/POST /api/employer/workshops`, `POST /api/employer/workshops/{id}/invite` |
| **Assignments & Grading** | `InspectionsGradingView.jsx` | Inspect apprentice submissions, approve/grade or request revision | `GET /api/employer/submissions`, `POST /api/employer/submissions/{id}/grade` |
| **Students & Apprentices** | `ApprenticesView.jsx` | Roster with `Company Employee` vs `Normal Learner` badge & filter, endorse master seal | `GET /api/employer/apprentices`, `PATCH /api/employer/apprentices/{id}/endorse` |
| **Learners** | `LearnersDirectoryView.jsx` | Card-wise learner profiles, search, Trade Track & Learner Type filters, **Hexagonal Course Badges**, `View Profile` modal with direct **Send Message** | `GET /api/employer/learners-directory`, `POST /api/messages/send` |
| **Manage Learners** | `ManageLearnersView.jsx` | Add/remove employees, filter (`Company Employee` / `Normal Learner`), toggle Active/Suspended, granular per-course & per-content-type (`video`,`pdf`,`text`,`assignment`) permissions, direct invite | `GET/POST /api/employer/managed-learners`, `PATCH /api/employer/managed-learners/{id}/access`, `DELETE /api/employer/managed-learners/{id}` |
| **Job Posts** | `AdminJobsView.jsx` (`roleMode="employer"`) | Post jobs with `status = 'Pending'` (waits for Admin approval before going live) | `GET/POST /api/employer/jobs`, `DELETE /api/employer/jobs/{id}` |
| **Messages** | `EmployerMessagesView.jsx` | Two-way chat with learners & company employees, New Chat picker, All/Unread/Employees filters | `GET /api/messages/threads`, `POST /api/messages/send`, `PATCH /api/messages/threads/{id}/read` |

---

### D. Admin Portal (`src/components/admin/`)

| Sidebar Section & Page | Component | Key Features & Data | Laravel Endpoints |
| :--- | :--- | :--- | :--- |
| **Admin Dashboard** | `AdminDashboardHome.jsx` | Pending certificates, pending employer content, pending jobs, total/restricted users | `GET /api/admin/dashboard` |
| **User Access Control** | `AccessControlView.jsx` | Manually add users (`student` / `instructor`), remove users, set `Active` / `Restricted` / `Suspended`, apply granular restrictions | `GET/POST /api/admin/users`, `PATCH /api/admin/users/{id}/restrict`, `DELETE /api/admin/users/{id}` |
| **Certificate Approvals** | `CertificateApprovalsView.jsx` | Inspect & approve/reject employer-endorsed learner certificates | `GET /api/admin/certificates/approvals`, `PATCH /api/admin/certificates/approvals/{id}` |
| **Approve Content** | `AdminContentView.jsx` (`mode="approve"`) | Preview & approve/reject content posted by Employers | `GET /api/admin/content/submissions`, `PATCH /api/admin/content/submissions/{id}` |
| **Approve Job Posts** | `AdminJobsView.jsx` (`roleMode="admin-approve"`) | Approve or reject job posts submitted by Employers (approved jobs become live in Learner Portal) | `GET /api/admin/jobs/approvals`, `PATCH /api/admin/jobs/{id}/status` |
| **Upload Content** | `AdminContentView.jsx` (`mode="upload"`) | Directly publish Video/PDF/Text/Capstone modules & manage all live content | `GET/POST /api/admin/content/materials`, `DELETE /api/admin/content/materials/{id}` |
| **Upload Job Posts** | `AdminJobsView.jsx` (`roleMode="admin-upload"`) | Directly publish live job posts | `POST /api/admin/jobs`, `DELETE /api/admin/jobs/{id}` |
| **Issue Certificates** | `AdminIssueCertificatesView.jsx` | Provide official course certificates for Admin-published courses | `POST /api/admin/certificates/issue`, `DELETE /api/admin/certificates/{id}` |

---

## 4. Recommended Laravel Middleware (`EnsureUserRole`)

Create `app/Http/Middleware/EnsureUserRole.php` and register alias `'role' => EnsureUserRole::class` in `bootstrap/app.php`:

```php
<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class EnsureUserRole
{
    public function handle(Request $request, Closure $next, string ...$roles)
    {
        $user = $request->user();
        if (!$user || !in_array($user->role, $roles, true)) {
            return response()->json(['message' => 'Forbidden: insufficient role permissions.'], 403);
        }

        if ($user->status === 'Suspended') {
            return response()->json(['message' => 'Account suspended by administrator.'], 403);
        }

        return $next($request);
    }
}
```
