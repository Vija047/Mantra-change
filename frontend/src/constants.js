const rawBackendUrl = import.meta.env.VITE_BACKEND_URL || 'https://mantra-change-yyjl.vercel.app';
export const BACKEND_URL = rawBackendUrl.replace(/\/$/, '');
export const API_BASE = `${BACKEND_URL}/api`;
