// Backend: routes/authRoutes.js (controllers/authController.js)
import { api, unwrap } from './api';

export const authService = {
  // POST /api/auth/login  -> { token, user }
  login: (email, password) =>
    api.post('/auth/login', { email, password }).then(unwrap),

  // POST /api/auth/google  body: { idToken } -> { token, user }
  googleLogin: (idToken) =>
    api.post('/auth/google', { idToken }).then(unwrap),

  // GET /api/auth/me -> { user }
  getMe: () => api.get('/auth/me').then(unwrap),

  // PATCH /api/auth/change-password body: { oldPassword, newPassword }
  changePassword: (oldPassword, newPassword) =>
    api.patch('/auth/change-password', { oldPassword, newPassword }).then(unwrap),
};
