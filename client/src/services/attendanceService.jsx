// Backend: routes/attendanceRoutes.js (controllers/attendanceController.js)
import { api, unwrap } from './api';

export const attendanceService = {
  // POST /api/attendance/scan  body: { token } (register_admin only)
  // A 401 here means the QR is expired/invalid, which must NOT log the user out.
  scanQr: (token) => api.post('/attendance/scan', { token }).then(unwrap),

  // GET /api/attendance/records?student&batch&date (admin, register_admin, lecturer)
  listRecords: (params = {}) => api.get('/attendance/records', { params }).then(unwrap),
};
