// Backend: routes/assignmentRoutes.js (controllers/assignmentController.js)
import { api, unwrap } from './api';

export const assignmentService = {
  // GET /api/assignments?batch
  list: (params = {}) => api.get('/assignments', { params }).then(unwrap),

  // POST /api/assignments (lecturer)
  create: (payload) => api.post('/assignments', payload).then(unwrap),

  // PUT /api/assignments/:id (lecturer, admin)
  update: (id, payload) => api.put(`/assignments/${id}`, payload).then(unwrap),

  // DELETE /api/assignments/:id (lecturer, admin)
  remove: (id) => api.delete(`/assignments/${id}`).then(unwrap),
};
