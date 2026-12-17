/**
 * REST API Client for Walzade Health & Fitness Club PHP Backend
 */

const API_BASE = import.meta.env.VITE_API_BASE || '/api';

let cachedCsrfToken = '';

export function setCsrfToken(token) {
  cachedCsrfToken = token || '';
}

export function getCsrfToken() {
  return cachedCsrfToken;
}

export function resolveAssetUrl(path) {
  if (!path || typeof path !== 'string') return '';
  if (/^(https?:)?\/\//i.test(path) || path.startsWith('data:') || path.startsWith('blob:')) {
    return path;
  }
  const normalized = path.startsWith('/') ? path : `/${path}`;
  if (normalized.startsWith('/uploads/') && /^https?:\/\//i.test(API_BASE)) {
    const origin = API_BASE.replace(/\/api\/?$/, '');
    return `${origin}${normalized}`;
  }
  return normalized;
}

async function request(path, options = {}) {
  const url = `${API_BASE}${path}`;
  const isFormData = options.body instanceof FormData;

  const headers = {
    Accept: 'application/json',
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(cachedCsrfToken ? { 'X-CSRF-Token': cachedCsrfToken } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(url, {
    credentials: 'include',
    ...options,
    headers,
  });

  const contentType = response.headers.get('content-type') || '';
  let data = null;
  if (contentType.includes('application/json')) {
    data = await response.json();
  } else {
    const text = await response.text();
    data = { success: false, message: text || 'Unexpected server response.' };
  }

  if (data && data.csrf_token) {
    cachedCsrfToken = data.csrf_token;
  }

  if (!response.ok || (data && data.success === false)) {
    const error = new Error(data?.message || `Request failed (${response.status})`);
    error.status = response.status;
    error.payload = data;
    throw error;
  }

  return data;
}

export const api = {
  // Public Endpoints
  getBootstrap: () => request('/public/bootstrap'),
  submitMembershipEnquiry: (payload) =>
    request('/enquiries/membership', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  submitContactEnquiry: (payload) =>
    request('/enquiries/contact', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Admin Auth
  getSession: () => request('/admin/me'),
  login: (email, password) =>
    request('/admin/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  logout: () =>
    request('/admin/logout', {
      method: 'POST',
    }),
  changePassword: (currentPassword, newPassword) =>
    request('/admin/change-password', {
      method: 'POST',
      body: JSON.stringify({ current_password: currentPassword, new_password: newPassword }),
    }),

  // Admin Dashboard & Settings
  getAdminDashboard: () => request('/admin/dashboard'),
  updateSettings: (payload) =>
    request('/admin/settings', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  // Membership CRUD
  getAdminPlans: () => request('/admin/plans'),
  createPlan: (payload) =>
    request('/admin/plans', { method: 'POST', body: JSON.stringify(payload) }),
  updatePlan: (id, payload) =>
    request(`/admin/plans/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deletePlan: (id) =>
    request(`/admin/plans/${id}`, { method: 'DELETE' }),

  // Enquiries CRUD + CSV
  getEnquiries: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/admin/enquiries${qs ? `?${qs}` : ''}`);
  },
  updateEnquiryStatus: (type, id, payload) =>
    request(`/admin/enquiries/${type}/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  getExportEnquiriesUrl: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return `${API_BASE}/admin/enquiries/export${qs ? `?${qs}` : ''}`;
  },

  // Workout Categories & Exercises CRUD
  getAdminWorkouts: () => request('/admin/workouts'),
  updateWorkoutCategory: (id, payload) =>
    request(`/admin/workout-categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  createExercise: (payload) =>
    request('/admin/exercises', { method: 'POST', body: JSON.stringify(payload) }),
  updateExercise: (id, payload) =>
    request(`/admin/exercises/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteExercise: (id) =>
    request(`/admin/exercises/${id}`, { method: 'DELETE' }),

  // Nutrition CRUD
  getAdminNutrition: () => request('/admin/nutrition'),
  createNutrition: (payload) =>
    request('/admin/nutrition', { method: 'POST', body: JSON.stringify(payload) }),
  updateNutrition: (id, payload) =>
    request(`/admin/nutrition/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteNutrition: (id) =>
    request(`/admin/nutrition/${id}`, { method: 'DELETE' }),

  // Equipment CRUD
  getAdminEquipment: () => request('/admin/equipment'),
  updateEquipmentCategory: (id, payload) =>
    request(`/admin/equipment-categories/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  createEquipmentItem: (payload) =>
    request('/admin/equipment', { method: 'POST', body: JSON.stringify(payload) }),
  updateEquipmentItem: (id, payload) =>
    request(`/admin/equipment/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteEquipmentItem: (id) =>
    request(`/admin/equipment/${id}`, { method: 'DELETE' }),

  // Fitness Programs CRUD
  getAdminPrograms: () => request('/admin/programs'),
  createProgram: (payload) =>
    request('/admin/programs', { method: 'POST', body: JSON.stringify(payload) }),
  updateProgram: (id, payload) =>
    request(`/admin/programs/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteProgram: (id) =>
    request(`/admin/programs/${id}`, { method: 'DELETE' }),

  // Supplements Showcase CRUD
  getAdminSupplements: () => request('/admin/supplements'),
  createSupplement: (payload) =>
    request('/admin/supplements', { method: 'POST', body: JSON.stringify(payload) }),
  updateSupplement: (id, payload) =>
    request(`/admin/supplements/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteSupplement: (id) =>
    request(`/admin/supplements/${id}`, { method: 'DELETE' }),

  // Photo Gallery CRUD
  getAdminGallery: () => request('/admin/gallery'),
  createGalleryPhoto: (payload) =>
    request('/admin/gallery', { method: 'POST', body: JSON.stringify(payload) }),
  updateGalleryPhoto: (id, payload) =>
    request(`/admin/gallery/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteGalleryPhoto: (id) =>
    request(`/admin/gallery/${id}`, { method: 'DELETE' }),

  // Training Videos (4 Slots)
  getAdminVideos: () => request('/admin/videos'),
  updateVideoSlot: (slotNumber, payload) =>
    request(`/admin/videos/${slotNumber}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  uploadVideoToSlot: (slotNumber, formData) =>
    request(`/admin/videos/${slotNumber}/upload`, {
      method: 'POST',
      body: formData,
    }),
  deleteVideoFromSlot: (slotNumber) =>
    request(`/admin/videos/${slotNumber}`, {
      method: 'DELETE',
    }),

  // Coaches CRUD
  getAdminCoaches: () => request('/admin/coaches'),
  createCoach: (payload) =>
    request('/admin/coaches', { method: 'POST', body: JSON.stringify(payload) }),
  updateCoach: (id, payload) =>
    request(`/admin/coaches/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteCoach: (id) =>
    request(`/admin/coaches/${id}`, { method: 'DELETE' }),

  // Media Assets
  getMediaAssets: () => request('/admin/media'),
  uploadMedia: (file, sectionTag = 'general', altText = '') => {
    const fd = new FormData();
    fd.append('file', file);
    fd.append('section_tag', sectionTag);
    fd.append('alt_text', altText);
    return request('/admin/media/upload', { method: 'POST', body: fd });
  },
  deleteMedia: (id) =>
    request(`/admin/media/${id}`, { method: 'DELETE' }),
};
