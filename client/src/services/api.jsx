import axios from 'axios';
import { API_BASE_URL } from '../config/env';
import { TOKEN_KEY } from '../config/constants';

export const SESSION_EXPIRED_EVENT = 'ims:session-expired';

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

// One Axios instance for the whole app. Pages never hardcode backend URLs.
export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
});

api.interceptors.request.use((config) => {
  const token = tokenStorage.get();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// The backend returns 401 with "Invalid or expired token." / "User not found."
// for dead sessions. Other 401s (wrong password, expired QR) must not log the user out.
const SESSION_MESSAGE_PATTERN = /token|user not found|authentication required/i;

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const message = error.response?.data?.message || '';
    if (status === 401 && SESSION_MESSAGE_PATTERN.test(message)) {
      tokenStorage.clear();
      window.dispatchEvent(new CustomEvent(SESSION_EXPIRED_EVENT));
    }
    return Promise.reject(error);
  }
);

// Backend responses look like { success, message, data }.
// Services return the inner `data` object so pages read e.g. res.assignments.
export const unwrap = (response) => response.data.data;
