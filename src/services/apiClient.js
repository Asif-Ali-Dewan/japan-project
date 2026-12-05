/**
 * Laravel Sanctum API Client & Route Registry
 * -------------------------------------------
 * Ready-to-connect HTTP client for the PHP/Laravel backend.
 * Set VITE_API_BASE_URL in .env (e.g. http://127.0.0.1:8000/api)
 * and VITE_USE_MOCK_DATA=false when switching from localStorage mocks to Laravel.
 */

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api';

const TOKEN_KEY = 'samurai_sanctum_token';

export const USE_MOCK_DATA =
  (import.meta.env.VITE_USE_MOCK_DATA ?? 'true') === 'true';

export const authStorage = {
  getToken: () => localStorage.getItem(TOKEN_KEY),
  setToken: (token) => localStorage.setItem(TOKEN_KEY, token),
  clearToken: () => localStorage.removeItem(TOKEN_KEY),
};

async function request(endpoint, options = {}) {
  const token = authStorage.getToken();
  const isFormData = options.body instanceof FormData;

  const headers = {
    Accept: 'application/json',
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
    credentials: 'include',
  });

  if (response.status === 401) {
    authStorage.clearToken();
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(data?.message || `HTTP ${response.status}`);
    error.status = response.status;
    error.errors = data?.errors || null;
    throw error;
  }

  return data;
}

export const apiClient = {
  get: (endpoint) => request(endpoint, { method: 'GET' }),
  post: (endpoint, body) =>
    request(endpoint, {
      method: 'POST',
      body: body instanceof FormData ? body : JSON.stringify(body),
    }),
  put: (endpoint, body) =>
    request(endpoint, {
      method: 'PUT',
      body: body instanceof FormData ? body : JSON.stringify(body),
    }),
  patch: (endpoint, body) =>
    request(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),
  del: (endpoint) => request(endpoint, { method: 'DELETE' }),
};

export const API_ROUTES = {
  // Auth
  LOGIN: '/auth/login',
  REGISTER: '/auth/register',
  LOGOUT: '/auth/logout',
  ME: '/auth/me',

  // Public Catalog
  PUBLIC_COURSES: '/courses',
  PUBLIC_COURSE_DETAIL: (id) => `/courses/${id}`,

  // Learner Portal
  LEARNER_DASHBOARD: '/learner/dashboard',
  LEARNER_MY_COURSES: '/learner/courses',
  LEARNER_ENROLL: (courseId) => `/learner/courses/${courseId}/enroll`,
  LEARNER_COMPLETE_MATERIAL: (materialId) => `/learner/materials/${materialId}/complete`,
  LEARNER_ASSIGNMENTS: '/learner/assignments',
  LEARNER_SUBMIT_ASSIGNMENT: (id) => `/learner/assignments/${id}/submit`,
  LEARNER_CERTIFICATES: '/learner/certificates',
  LEARNER_BADGES: '/learner/badges',
  LEARNER_HISTORY: '/learner/history',
  LEARNER_JOBS: '/learner/jobs',
  LEARNER_APPLY_JOB: (jobId) => `/learner/jobs/${jobId}/apply`,
  LEARNER_PROFILE: '/learner/profile',

  // Employer Portal (internal role key: instructor / employer)
  EMPLOYER_COURSES: '/employer/courses',
  EMPLOYER_COURSE_MATERIALS: (courseId) => `/employer/courses/${courseId}/materials`,
  EMPLOYER_INVITE_COURSE: (courseId) => `/employer/courses/${courseId}/invite`,
  EMPLOYER_WORKSHOPS: '/employer/workshops',
  EMPLOYER_INVITE_WORKSHOP: (workshopId) => `/employer/workshops/${workshopId}/invite`,
  EMPLOYER_SUBMISSIONS: '/employer/submissions',
  EMPLOYER_GRADE_SUBMISSION: (id) => `/employer/submissions/${id}/grade`,
  EMPLOYER_APPRENTICES: '/employer/apprentices',
  EMPLOYER_LEARNERS_DIRECTORY: '/employer/learners-directory',
  EMPLOYER_MANAGED_LEARNERS: '/employer/managed-learners',
  EMPLOYER_LEARNER_ACCESS: (userId) => `/employer/managed-learners/${userId}/access`,
  EMPLOYER_JOBS: '/employer/jobs',

  // Two-Way Messaging (Shared between Employer & Learner)
  MESSAGE_THREADS: '/messages/threads',
  SEND_MESSAGE: '/messages/send',
  MARK_THREAD_READ: (threadId) => `/messages/threads/${threadId}/read`,

  // Admin Portal
  ADMIN_DASHBOARD: '/admin/dashboard',
  ADMIN_USERS: '/admin/users',
  ADMIN_RESTRICT_USER: (userId) => `/admin/users/${userId}/restrict`,
  ADMIN_CERT_APPROVALS: '/admin/certificates/approvals',
  ADMIN_UPDATE_CERT_APPROVAL: (id) => `/admin/certificates/approvals/${id}`,
  ADMIN_ISSUE_CERTIFICATE: '/admin/certificates/issue',
  ADMIN_CONTENT_SUBMISSIONS: '/admin/content/submissions',
  ADMIN_APPROVE_CONTENT: (id) => `/admin/content/submissions/${id}`,
  ADMIN_MATERIALS: '/admin/content/materials',
  ADMIN_JOB_APPROVALS: '/admin/jobs/approvals',
  ADMIN_UPDATE_JOB_STATUS: (id) => `/admin/jobs/${id}/status`,
  ADMIN_JOBS: '/admin/jobs',
};
