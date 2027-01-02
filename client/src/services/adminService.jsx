// Backend: routes/adminRoutes.js — mounted at /api/admin.
// The controller file it imports (controllers/adminController.js) is NOT in the
// backend zip, so no calls are made here yet. Branch/lecturer/register-admin
// logic exists in other controllers that are not wired to these paths.
export const ADMIN_PLANNED_ENDPOINTS = {
  dashboard: [{ method: 'GET', path: '/api/admin/dashboard', status: 'Handler missing', note: 'adminController.getDashboard not found' }],
  lecturers: [
    { method: 'GET', path: '/api/admin/lecturers', status: 'Handler missing' },
    { method: 'POST', path: '/api/admin/lecturers', status: 'Handler missing' },
    { method: 'PUT', path: '/api/admin/lecturers/:id', status: 'Handler missing' },
    { method: 'DELETE', path: '/api/admin/lecturers/:id', status: 'Handler missing' },
    { method: 'POST', path: '/api/admin/assign-lecturer', status: 'Handler missing' },
  ],
  registerAdmins: [{ method: 'POST', path: '/api/admin/register-admins', status: 'Handler missing' }],
  branches: [
    { method: 'GET', path: '/api/admin/branches', status: 'Handler missing', note: 'branchController.getBranches exists but is not mounted here' },
    { method: 'POST', path: '/api/admin/branches', status: 'Handler missing' },
    { method: 'PUT', path: '/api/admin/branches/:id', status: 'Handler missing' },
    { method: 'DELETE', path: '/api/admin/branches/:id', status: 'Handler missing' },
  ],
};
