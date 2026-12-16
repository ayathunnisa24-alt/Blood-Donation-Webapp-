/**
 * Real Backend REST API Client
 * ----------------------------
 * All application state is persisted in the SQLite database via /api.
 * No sample, mock, or fallback data is generated on the client.
 */

const TOKEN_STORAGE_KEY = 'blood_registry_auth_token';
const API_BASE =
  (typeof process !== 'undefined' && process.env?.VITE_API_BASE_URL
    ? process.env.VITE_API_BASE_URL.replace(/\/+$/, '')
    : '') || '/api';

export function getStoredToken() {
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredToken(token) {
  try {
    if (token) {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage restriction
  }
}

export async function apiRequest(endpoint, options = {}) {
  const token = getStoredToken();
  const url = `${API_BASE}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

  let res;
  try {
    res = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {}),
      },
    });
  } catch {
    const err = new Error('Unable to connect to the database server. Ensure the backend service is running.');
    err.status = 503;
    throw err;
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}
