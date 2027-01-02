// Backend: routes/lecturerRoutes.js — mounted at /api/lecturer.
// controllers/lecturerController.js is NOT in the backend zip.
export const LECTURER_PLANNED_ENDPOINTS = {
  dashboard: [{ method: 'GET', path: '/api/lecturer/dashboard', status: 'Handler missing' }],
  courses: [{ method: 'GET', path: '/api/lecturer/courses', status: 'Handler missing' }],
  students: [
    { method: 'GET', path: '/api/lecturer/students', status: 'Handler missing' },
    { method: 'GET', path: '/api/lecturer/students/:id', status: 'Handler missing' },
  ],
  batches: [{ method: 'GET', path: '/api/batches (or lecturer scope)', status: 'No route mounted (suggested path)', note: 'batchController.getBatches exists but is not routed' }],
  jobs: [{ method: 'POST/GET', path: '/api/jobs', status: 'No route mounted (suggested path)', note: 'jobController exists but is not routed' }],
  submissions: [
    { method: 'GET', path: '/api/assignments/:id/submissions', status: 'Declared; handler name missing', note: 'getSubmissions not exported by assignmentController' },
    { method: 'PATCH', path: '/api/assignments/submissions/:submissionId/evaluate', status: 'Declared; handler name missing', note: 'evaluateSubmission not exported' },
  ],
  publish: [
    { method: 'PATCH', path: '/api/assignments/:id/publish', status: 'No route mounted (suggested path)', note: 'publishAssignment exists but is not routed' },
    { method: 'PATCH', path: '/api/recordings/:id/publish', status: 'No route mounted (suggested path)', note: 'publishRecording exists but is not routed' },
  ],
};
