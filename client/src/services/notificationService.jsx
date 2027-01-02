// Backend: routes/notificationRoutes.js (controllers/notificationController.js)
import { api, unwrap } from './api';

export const notificationService = {
  // GET /api/notifications?page&limit&isRead
  list: (params = {}) => api.get('/notifications', { params }).then(unwrap),

  // PATCH /api/notifications/:id/read
  markRead: (id) => api.patch(`/notifications/${id}/read`).then(unwrap),

  // PATCH /api/notifications/read-all
  markAllRead: () => api.patch('/notifications/read-all').then(unwrap),

  // DELETE /api/notifications/:id
  remove: (id) => api.delete(`/notifications/${id}`).then(unwrap),
};
