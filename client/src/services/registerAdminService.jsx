// Backend: routes/registerAdminRoutes.js — mounted at /api/register-admin.
// controllers/registerAdminController.js is NOT in the backend zip.
// Student/KYC logic exists in userController.js and kycController.js but is not routed.
export const REGISTER_ADMIN_PLANNED_ENDPOINTS = {
  students: [
    { method: 'GET', path: '/api/register-admin/students', status: 'Handler missing' },
    { method: 'POST', path: '/api/register-admin/students', status: 'Handler missing' },
    { method: 'GET', path: '/api/register-admin/students/:id', status: 'Handler missing' },
    { method: 'PUT', path: '/api/register-admin/students/:id', status: 'Handler missing' },
    { method: 'DELETE', path: '/api/register-admin/students/:id', status: 'Handler missing' },
  ],
  kyc: [
    { method: 'POST', path: '/api/register-admin/students/:id/kyc', status: 'Handler missing' },
    { method: 'PATCH', path: '/api/register-admin/students/:id/kyc/verify', status: 'Handler missing', note: 'kycController.reviewKyc exists but is not routed' },
  ],
  manualAttendance: [{ method: 'POST', path: '/api/attendance/manual', status: 'Handler missing' }],
};
