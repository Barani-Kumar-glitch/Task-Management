import axios from 'axios';

const api = axios.create({
  baseURL: '/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

// In-Memory GET Cache
const cacheMap = new Map<string, any>();

export const clearApiCache = () => {
  cacheMap.clear();
};

if (typeof window !== 'undefined') {
  window.addEventListener('refreshData', () => {
    clearApiCache();
  });
}

// 1. Request Interceptor: Attach JWT Token & Serve Cached GET Responses
api.interceptors.request.use(
  (config) => {
    // Attach JWT Token FIRST
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Check Cache for GET requests (exclude /auth/ endpoints)
    const method = (config.method || 'get').toLowerCase();
    const isAuthEndpoint = config.url?.includes('/auth/');

    if (method === 'get' && !isAuthEndpoint && !config.headers?.['X-Skip-Cache']) {
      const cacheKey = `${token || 'anon'}:${config.url}?${JSON.stringify(config.params || {})}`;
      if (cacheMap.has(cacheKey)) {
        const cachedData = cacheMap.get(cacheKey);
        config.adapter = async () => ({
          data: cachedData,
          status: 200,
          statusText: 'OK (Cached)',
          headers: config.headers,
          config: config,
        });
      }
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// 2. Response Interceptor: Cache GET Responses, Handle Token Refresh & 401
api.interceptors.response.use(
  (response) => {
    const config = response.config;
    const method = (config.method || 'get').toLowerCase();
    const isAuthEndpoint = config.url?.includes('/auth/');
    const token = localStorage.getItem('access_token');

    // Cache successful GET responses (except auth endpoints)
    if (method === 'get' && !isAuthEndpoint && response.status >= 200 && response.status < 300) {
      const cacheKey = `${token || 'anon'}:${config.url}?${JSON.stringify(config.params || {})}`;
      cacheMap.set(cacheKey, response.data);
    }

    // Invalidate cache on POST, PUT, PATCH, DELETE mutations
    if (['post', 'put', 'patch', 'delete'].includes(method) && !isAuthEndpoint) {
      clearApiCache();
    }

    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const refreshToken = localStorage.getItem('refresh_token');
      if (refreshToken) {
        try {
          const res = await axios.post('/api/v1/auth/refresh/', { refresh: refreshToken });
          localStorage.setItem('access_token', res.data.access);
          originalRequest.headers.Authorization = `Bearer ${res.data.access}`;
          return api(originalRequest);
        } catch (refreshErr) {
          clearApiCache();
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

export default api;
