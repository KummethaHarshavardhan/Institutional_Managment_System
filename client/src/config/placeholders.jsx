// Integration placeholders: each page that depends on a missing backend API
// is described here, so the UI states exactly what the backend must provide.
export const PLACEHOLDERS = {
  adminBranches: {
    title: 'Branch Management',
    subtitle: 'Create, update and deactivate institution branches.',
    endpoints: [
      { method: 'GET', path: '/api/admin/branches', status: 'Handler missing', note: 'branchController.getBranches exists but is not mounted under /api/admin' },
      { method: 'POST', path: '/api/admin/branches', status: 'Handler missing' },
      { method: 'PUT', path: '/api/admin/branches/:id', status: 'Handler missing' },
      { method: 'DELETE', path: '/api/admin/branches/:id', status: 'Handler missing' },
    ],
    features: ['Branch table with search', 'Create / edit branch form', 'Deactivate with confirmation'],
  },
  adminCourses: {
    title: 'Course Management',
    subtitle: 'Courses offered by each branch.',
    endpoints: [
      { method: 'GET/POST/PUT/DELETE', path: '/api/courses', status: 'No route mounted (suggested path)', note: 'courseController has create, list, update and deactivate handlers' },
    ],
    features: ['Course list per branch', 'Create / edit course', 'Deactivate course'],
  },
  adminBatches: {
    title: 'Batch Management',
    subtitle: 'Batches, their courses and assigned lecturers.',
    endpoints: [
      { method: 'GET/POST/PUT/DELETE', path: '/api/batches', status: 'No route mounted (suggested path)', note: 'batchController has create, list, update and deactivate handlers' },
    ],
    features: ['Batch table filtered by course and branch', 'Assign lecturers to batches', 'Set start and end dates'],
  },
  adminLecturers: {
    title: 'Lecturer Management',
    subtitle: 'Create lecturers, update them, and assign them to branches and courses.',
    endpoints: [
      { method: 'GET', path: '/api/admin/lecturers', status: 'Handler missing' },
      { method: 'POST', path: '/api/admin/lecturers', status: 'Handler missing' },
      { method: 'PUT', path: '/api/admin/lecturers/:id', status: 'Handler missing' },
      { method: 'DELETE', path: '/api/admin/lecturers/:id', status: 'Handler missing' },
      { method: 'POST', path: '/api/admin/assign-lecturer', status: 'Handler missing' },
    ],
    features: ['Lecturer table with search', 'Create / edit lecturer', 'Branch assignment', 'Course assignment'],
  },
  adminRegisterAdmins: {
    title: 'Register Admin Management',
    subtitle: 'Create register admins and assign them to branches.',
    endpoints: [
      { method: 'POST', path: '/api/admin/register-admins', status: 'Handler missing' },
      { method: 'GET', path: '/api/users?role=register_admin', status: 'No route mounted (suggested path)', note: 'userController.getUsers exists but is not routed' },
    ],
    features: ['Register admin table', 'Create register admin form', 'Assign branches'],
  },
  adminFeedback: {
    title: 'Feedback Management',
    subtitle: 'Feedback forms across all branches and their responses.',
    endpoints: [
      { method: 'GET', path: '/api/feedback', status: 'Admin not allowed by controller', note: 'feedbackController.getFeedbackForms only serves students' },
      { method: 'GET', path: '/api/feedback/:id/responses', status: 'Parameter mismatch', note: 'Route uses :id but controller reads req.params.formId' },
      { method: 'PATCH', path: '/api/feedback/:id/publish', status: 'No route mounted (suggested path)', note: 'publishFeedbackForm exists but is not routed' },
    ],
    features: ['Forms table', 'Response viewer', 'Publish control'],
  },
  rsStudents: {
    title: 'Student Management',
    subtitle: 'Register students, update their details and view profiles.',
    endpoints: [
      { method: 'GET', path: '/api/register-admin/students', status: 'Handler missing', note: 'userController.createUser/getUsers hold the logic but are not routed' },
      { method: 'POST', path: '/api/register-admin/students', status: 'Handler missing' },
      { method: 'GET', path: '/api/register-admin/students/:id', status: 'Handler missing' },
      { method: 'PUT', path: '/api/register-admin/students/:id', status: 'Handler missing' },
      { method: 'DELETE', path: '/api/register-admin/students/:id', status: 'Handler missing' },
    ],
    features: ['Student table with branch filter', 'Registration form', 'Student detail and edit page'],
  },
  rsKyc: {
    title: 'KYC Verification',
    subtitle: 'Review uploaded identity documents and approve or reject them.',
    endpoints: [
      { method: 'GET', path: '/api/kyc/pending', status: 'No route mounted (suggested path)', note: 'kycController.getPendingKyc exists but is not routed' },
      { method: 'PATCH', path: '/api/kyc/:id/review', status: 'No route mounted (suggested path)', note: 'kycController.reviewKyc exists but is not routed' },
      { method: 'POST', path: '/api/register-admin/students/:id/kyc', status: 'Handler missing', note: 'Upload needs multer (field "documents") plus file storage' },
    ],
    features: ['Pending document queue', 'Document preview', 'Approve / reject with reason'],
  },
  lecBatches: {
    title: 'Assigned Batches',
    subtitle: 'Batches and courses assigned to you.',
    endpoints: [
      { method: 'GET', path: '/api/lecturer/courses', status: 'Handler missing' },
      { method: 'GET', path: '/api/batches', status: 'No route mounted (suggested path)', note: 'batchController.getBatches exists but is not routed' },
    ],
    features: ['Batch cards with course and schedule', 'Student count per batch'],
  },
  lecStudents: {
    title: 'Assigned Students',
    subtitle: 'Students enrolled in your batches.',
    endpoints: [
      { method: 'GET', path: '/api/lecturer/students', status: 'Handler missing' },
      { method: 'GET', path: '/api/lecturer/students/:id', status: 'Handler missing' },
    ],
    features: ['Student list by batch', 'Student detail view', 'Attendance summary per student'],
  },
  lecJobs: {
    title: 'Jobs & Tasks',
    subtitle: 'Share job openings and tasks with your students.',
    endpoints: [
      { method: 'POST', path: '/api/jobs', status: 'No route mounted (suggested path)', note: 'jobController.createJob exists but is not routed' },
      { method: 'GET', path: '/api/jobs', status: 'No route mounted (suggested path)', note: 'jobController.getJobs exists but is not routed' },
      { method: 'PATCH', path: '/api/jobs/:id/publish', status: 'No route mounted (suggested path)' },
      { method: 'PUT/DELETE', path: '/api/jobs/:id', status: 'No route mounted (suggested path)' },
    ],
    features: ['Job composer', 'Target courses and batches', 'Publish and expiry date'],
  },
  stAttendance: {
    title: 'My Attendance',
    subtitle: 'Your attendance history and summary by batch.',
    endpoints: [
      { method: 'GET', path: '/api/student/attendance', status: 'Handler missing', note: 'attendanceController.getMyAttendance exists but is not routed' },
      { method: 'GET', path: '/api/attendance/summary', status: 'Handler missing' },
    ],
    features: ['Attendance calendar', 'Present / absent / late totals'],
  },
  stQr: {
    title: 'My QR Code',
    subtitle: 'Show this code to your register admin to mark attendance.',
    endpoints: [
      { method: 'GET', path: '/api/attendance/my-qr', status: 'Broken', note: 'Route is GET but the controller reads req.body.batchId' },
      { method: 'GET', path: 'Batch lookup for logged-in student', status: 'Not available', note: 'No enrollment or student profile endpoint is mounted' },
    ],
    features: ['Rotating QR code (valid 30 seconds)', 'Auto-refresh before expiry'],
  },
  stActivity: {
    title: 'Activity History',
    subtitle: 'Your recent actions and account activity.',
    endpoints: [
      { method: 'GET', path: '/api/student/activity', status: 'Handler missing' },
      { method: 'GET', path: '/api/audit-logs', status: 'No route mounted (suggested path)', note: 'auditController.getAuditLogs exists but is not routed' },
    ],
    features: ['Timeline of your activity'],
  },
  stJobs: {
    title: 'Jobs & Tasks',
    subtitle: 'Job openings and tasks shared by your lecturers.',
    endpoints: [
      { method: 'GET', path: '/api/jobs', status: 'No route mounted (suggested path)', note: 'jobController.getJobs exists but is not routed' },
    ],
    features: ['Job cards with eligibility', 'Apply link', 'Task checklist'],
  },
};
