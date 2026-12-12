// Base URL of the existing AutoZone DZ production backend
export const API_BASE_URL = 'https://autozone-dz-api.onrender.com';

// Prepared API endpoint paths for future integration (no requests made yet)
export const API_ENDPOINTS = {
  health: `${API_BASE_URL}/api/health`,
  products: `${API_BASE_URL}/api/products`,
  auth: {
    register: `${API_BASE_URL}/api/auth/register`,
    login: `${API_BASE_URL}/api/auth/login`,
    me: `${API_BASE_URL}/api/auth/me`,
  },
};
