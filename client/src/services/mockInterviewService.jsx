// Backend: routes/mockInterviewRoutes.js (controllers/mockInterviewController.js)
import { api, unwrap } from './api';

export const mockInterviewService = {
  // GET /api/mock-interviews
  list: () => api.get('/mock-interviews').then(unwrap),

  // POST /api/mock-interviews (lecturer)
  create: (payload) => api.post('/mock-interviews', payload).then(unwrap),

  // PUT /api/mock-interviews/:id (lecturer, admin)
  update: (id, payload) => api.put(`/mock-interviews/${id}`, payload).then(unwrap),
};
