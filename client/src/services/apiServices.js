// ─── Auth Service ────────────────────────────────────────────
import api from './api';

export const authService = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (data) => api.put('/auth/profile', data),
};

export const jobService = {
  getAll: (params) => api.get('/jobs', { params }),
  getById: (id) => api.get(`/jobs/${id}`),
  create: (data) => api.post('/jobs', data),
  update: (id, data) => api.put(`/jobs/${id}`, data),
  delete: (id) => api.delete(`/jobs/${id}`),
  getMyJobs: () => api.get('/jobs/recruiter/my-jobs'),
};

export const resumeService = {
  upload: (formData) => api.post('/resumes/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  getAll: () => api.get('/resumes'),
  getById: (id) => api.get(`/resumes/${id}`),
  delete: (id) => api.delete(`/resumes/${id}`),
};

export const applicationService = {
  apply: (data) => api.post('/applications', data),
  getMyApplications: () => api.get('/applications/my-applications'),
  getJobApplicants: (jobId) => api.get(`/applications/job/${jobId}`),
  updateStatus: (id, status) => api.put(`/applications/${id}/status`, { status }),
  getDashboardStats: () => api.get('/applications/dashboard-stats'),
};

export const aiService = {
  generateQuestions: (data) => api.post('/ai/interview-questions', data),
  getMyInterviews: () => api.get('/ai/my-interviews'),
  reAnalyze: (resumeId) => api.post(`/ai/re-analyze/${resumeId}`),
  getRecommendations: () => api.get('/ai/recommendations'),
};

export const interviewService = {
  // Text Interview
  startText: (data) => api.post('/interviews/text/start', data),
  submitAnswer: (data) => api.post('/interviews/text/answer', data),
  completeText: (data) => api.post('/interviews/text/complete', data),
  // MCQ Interview
  startMCQ: (data) => api.post('/interviews/mcq/start', data),
  submitMCQ: (data) => api.post('/interviews/mcq/submit', data),
  // Video Interview
  startVideo: (data) => api.post('/interviews/video/start', data),
  submitVideoAnswer: (data) => api.post('/interviews/video/answer', data),
  completeVideo: (data) => api.post('/interviews/video/complete', data),
  // General
  getHistory: () => api.get('/interviews/history'),
  getById: (id) => api.get(`/interviews/${id}`),
};
