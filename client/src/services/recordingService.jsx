// Backend: routes/recordingRoutes.js (controllers/recordingController.js)
// NOTE: the route uses multer (field "recording"), but the controller reads
// videoUrl / storageKey from the body and never stores the file. We send JSON,
// so the lecturer provides a video link. See README "Known backend issues".
import { api, unwrap } from './api';

export const recordingService = {
  // GET /api/recordings?batch
  list: (params = {}) => api.get('/recordings', { params }).then(unwrap),

  // POST /api/recordings (lecturer)
  create: (payload) => api.post('/recordings', payload).then(unwrap),

  // DELETE /api/recordings/:id (lecturer, admin)
  remove: (id) => api.delete(`/recordings/${id}`).then(unwrap),
};
