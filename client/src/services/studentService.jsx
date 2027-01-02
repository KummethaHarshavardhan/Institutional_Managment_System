// Backend: routes/studentRoutes.js — mounted at /api/student.
// controllers/studentController.js is NOT in the backend zip.
export const STUDENT_PLANNED_ENDPOINTS = {
  dashboard: [{ method: 'GET', path: '/api/student/dashboard', status: 'Handler missing' }],
  profileUpdate: [{ method: 'PUT', path: '/api/student/profile', status: 'Handler missing' }],
  attendance: [
    { method: 'GET', path: '/api/student/attendance', status: 'Handler missing', note: 'attendanceController.getMyAttendance exists but is not routed' },
    { method: 'GET', path: '/api/attendance/summary', status: 'Handler missing' },
  ],
  activity: [{ method: 'GET', path: '/api/student/activity', status: 'Handler missing' }],
  qr: [{ method: 'GET', path: '/api/attendance/my-qr', status: 'Broken', note: 'Route is GET but controller reads req.body.batchId; batch lookup API also missing' }],
};
