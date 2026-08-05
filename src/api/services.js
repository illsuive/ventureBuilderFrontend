import axiosClient from './axiosClient';

// --- 1. PROGRAM DISCOVERY (Public & Admin CRUD) ---
export const programApi = {
  getAll: (params) => axiosClient.get('/programs', { params }),
  getById: (id) => axiosClient.get(`/programs/${id}`),
};

// --- 2. RECOMMENDATIONS (Protected & Filters) ---
export const recommendationApi = {
  getByProfile: () => axiosClient.get('/recommendations'),
  getByFilters: (filters) => axiosClient.post('/recommendations', filters),
};

// --- 3. STUDENT OPERATIONS ---
export const studentApi = {
  getProfile: () => axiosClient.get('/student/profile'),
  updateProfile: (profileData) => axiosClient.put('/student/profile', profileData),
  getRecommendations: () => axiosClient.get('/student/recommendations'),
  applyToProgram: (applicationData) => axiosClient.post('/student/apply', applicationData),
  getMyApplications: () => axiosClient.get('/student/applications'),
  toggleSaveProgram: (programId) => axiosClient.post(`/student/saved-programs/${programId}/toggle`),
};

// --- 4. APPLICATION MANAGEMENT ---
export const applicationApi = {
  apply: (programData) => axiosClient.post('/applications', programData),
  getMyApplications: () => axiosClient.get('/applications/my-applications'),
  getById: (id) => axiosClient.get(`/applications/${id}`),
  updateStatus: (id, statusData) => axiosClient.patch(`/applications/${id}/status`, statusData),
  runAiEvaluation: (id) => axiosClient.post(`/applications/${id}/ai-evaluate`),
  getById: (id) => axiosClient.get(`/applications/${id}`),
};

// --- 5. COUNSELOR DASHBOARD ---
export const counselorApi = {
  getAssignedApplications: () => axiosClient.get('/counselor/applications'),
  reviewApplication: (id, reviewData) => axiosClient.patch(`/counselor/applications/${id}/review`, reviewData),
  runAiEvaluation: (id) => axiosClient.post(`/counselor/applications/${id}/ai-evaluate`),
};

// --- 6. ADMIN DASHBOARD ---
export const adminApi = {
  // Stats
  getStats: () => axiosClient.get('/admin/stats'),

  // Program CRUD (Mapped to /programs to match backend programRoutes.js)
  createProgram: (data) => axiosClient.post('/programs', data),
  updateProgram: (id, data) => axiosClient.put(`/programs/${id}`, data),
  deleteProgram: (id) => axiosClient.delete(`/programs/${id}`),

  // Users & Counselors
  getAllUsers: (params) => axiosClient.get('/admin/users', { params }),
  getAllCounselors: () => axiosClient.get('/admin/counselors'),
  toggleUserStatus: (userId) => axiosClient.patch(`/admin/users/${userId}/toggle-status`),
  createCounselor: (data) => axiosClient.post('/admin/counselors', data),

  // Application Decisions
  finalizeDecision: (id, data) => axiosClient.patch(`/admin/applications/${id}/decision`, data),
};

// --- 7. AUTHENTICATION ---
export const authApi = {
  login: (credentials) => axiosClient.post('/auth/login', credentials),
  register: (userData) => axiosClient.post('/auth/register', userData),
  verifyOtp: (data) => axiosClient.post('/auth/verify-otp', data),
  resendOtp: (data) => axiosClient.post('/auth/resend-otp', data),
  getMe: () => axiosClient.get('/auth/me'),
};

export default axiosClient;