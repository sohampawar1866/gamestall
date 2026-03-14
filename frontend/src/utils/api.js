import axios from 'axios';
import { useAuth } from '../store/useAuth.js';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL + '/api',
    withCredentials: true, // required for httpOnly cookies if used
});

// Request Interceptor: add the JWT token to headers if it exists
api.interceptors.request.use((config) => {
    const token = useAuth.getState().token;
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Response Interceptor: handle token expiration globally
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            const url = error.config?.url || '';
            // Don't auto-logout on the login endpoints themselves
            const isAuthRoute = url.includes('/auth/google') || url.includes('/auth/admin/login');
            if (!isAuthRoute) {
                useAuth.getState().logout();
                window.dispatchEvent(new Event('auth:expired'));
            }
        }
        return Promise.reject(error);
    }
);

export default api;
