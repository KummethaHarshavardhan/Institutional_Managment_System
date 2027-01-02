// Integration placeholders: each page that depends on a missing backend API
// is described here, so the UI states exactly what the backend must provide.
export const PLACEHOLDERS = {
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
