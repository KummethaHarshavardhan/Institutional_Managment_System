# API integration status

Status is based on the backend files as provided in `Institution_Managment_System.zip`.
Paths marked **(suggested)** do not exist in the backend. They are proposals for the backend team.

## A. Connected endpoints

These are called from the frontend. Some need the backend fixes listed in the README, section 7,
before they work.

| Area | Method and path | Used by | Role(s) | Backend note |
|---|---|---|---|---|
| Auth | `POST /api/auth/login` | Login page | All | Works in controller |
| Auth | `POST /api/auth/google` | Login page (Google) | All | Needs `VITE_GOOGLE_CLIENT_ID` |
| Auth | `GET /api/auth/me` | Session restore, profile | All | Works in controller |
| Auth | `PATCH /api/auth/change-password` | Change password page | All | Works in controller |
| Notifications | `GET /api/notifications` | Bell (polled every 60 s), notifications page | All | Works |
| Notifications | `PATCH /api/notifications/:id/read` | Notifications page | All | Route calls `markAsRead`; controller exports `markNotificationRead` |
| Notifications | `PATCH /api/notifications/read-all` | Bell, notifications page | All | Route calls `markAllAsRead`; controller exports `markAllNotificationsRead` |
| Notifications | `DELETE /api/notifications/:id` | Notifications page | All | Works |
| Assignments | `GET /api/assignments` | Overview counts, assignment lists | All | Works |
| Assignments | `POST /api/assignments` | Lecturer, create | Lecturer | Works (JSON body) |
| Assignments | `PUT /api/assignments/:id` | Lecturer, edit | Lecturer | Works |
| Assignments | `DELETE /api/assignments/:id` | Lecturer, delete | Lecturer | Works |
| Recordings | `GET /api/recordings` | Overview counts, recording lists | All | Works |
| Recordings | `POST /api/recordings` | Lecturer, add recording link | Lecturer | Sends JSON. File upload is ignored by the controller |
| Recordings | `DELETE /api/recordings/:id` | Lecturer, delete | Lecturer | Works |
| Mock interviews | `GET /api/mock-interviews` | Overview counts, schedules | All | Works |
| Mock interviews | `POST /api/mock-interviews` | Lecturer, schedule | Lecturer | Works |
| Mock interviews | `PUT /api/mock-interviews/:id` | Lecturer, edit | Lecturer | Works |
| Feedback | `GET /api/feedback` | Student, feedback list | Student | Controller allows students only |
| Feedback | `POST /api/feedback` | Register admin, create form | Register Admin, Admin | Route calls `createFeedback`; controller exports `createFeedbackForm` |
| Feedback | `POST /api/feedback/:id/submit` | Student, submit answers | Student | Works. Body sends `feedbackFormId` too |
| Attendance | `GET /api/attendance/records` | Attendance pages, overview counts | Admin, Register Admin, Lecturer | Route calls `getAttendanceRecords`; controller exports `getAttendance`. Query: `date`, `batch`, `student` |
| Attendance | `POST /api/attendance/scan` | QR scanner, manual token | Register Admin | Works. Expired QR returns 401 and does not sign out |

## B. Pending endpoints (shown as placeholders)

Each page below is built and shows the endpoint list from `src/config/placeholders.jsx`.

### Admin
| Page | Endpoints required | Backend status |
|---|---|---|
| Branches | `GET/POST /api/admin/branches`, `PUT/DELETE /api/admin/branches/:id` | Handlers missing. `branchController` has the logic but is not mounted under `/api/admin` |
| Courses | `GET/POST/PUT/DELETE` course endpoints **(suggested: `/api/courses`)** | No route. `courseController` exists |
| Batches | `GET/POST/PUT/DELETE` batch endpoints **(suggested: `/api/batches`)** | No route. `batchController` exists |
| Lecturers | `GET/POST /api/admin/lecturers`, `PUT/DELETE /api/admin/lecturers/:id`, `POST /api/admin/assign-lecturer` | Handlers missing (`adminController.js` not in zip) |
| Register admins | `POST /api/admin/register-admins`; list **(suggested: `/api/users?role=register_admin`)** | Create handler missing. `userController.getUsers` not routed |
| Feedback | List, publish and responses | See section C |

### Register admin
| Page | Endpoints required | Backend status |
|---|---|---|
| Students | `GET/POST /api/register-admin/students`, `GET/PUT/DELETE /api/register-admin/students/:id` | Handlers missing. Logic is in `userController`, not routed |
| KYC verification | Pending list **(suggested: `/api/kyc/pending`)**, review **(suggested: `/api/kyc/:id/review`)**, upload `POST /api/register-admin/students/:id/kyc` | `kycController` exists but is not routed. Upload handler missing |
| Manual attendance | `POST /api/attendance/manual` | Declared in routes, handler missing |
| Feedback list and publish | `PATCH /api/feedback/:id/publish` **(suggested)**; list for this role | See section C |

### Lecturer
| Page | Endpoints required | Backend status |
|---|---|---|
| Assigned batches | `GET /api/lecturer/courses`, batch list **(suggested: `/api/batches`)** | Handler missing; batch controller not routed |
| Assigned students | `GET /api/lecturer/students`, `GET /api/lecturer/students/:id` | Handler missing |
| Jobs and tasks | `POST/GET /api/jobs`, `PATCH /api/jobs/:id/publish`, `PUT/DELETE /api/jobs/:id` **(suggested)** | `jobController` exists but is not routed |
| Assignment submissions | `GET /api/assignments/:id/submissions`, `PATCH /api/assignments/submissions/:submissionId/evaluate` | Declared; handler names not exported |
| Publish assignments and recordings | `PATCH /api/assignments/:id/publish`, `PATCH /api/recordings/:id/publish` **(suggested)** | Controllers exist; no routes |
| Interview results | `PATCH /api/mock-interviews/:id/result` **(suggested)** | `updateInterviewResult` exists; not routed |

### Student
| Page | Endpoints required | Backend status |
|---|---|---|
| My attendance | `GET /api/student/attendance`, `GET /api/attendance/summary` | Handlers missing. `getMyAttendance` exists but is not routed |
| My QR code | `GET /api/attendance/my-qr` (fix body issue), plus a batch lookup endpoint | Route is GET but reads body. No batch lookup exists |
| Jobs and tasks | `GET /api/jobs` **(suggested)** | `jobController` not routed |
| Activity | `GET /api/student/activity`; audit logs **(suggested: `/api/audit-logs`)** | Handler missing. `auditController` not routed |
| Profile editing | `PUT /api/student/profile` | Handler missing |
| Scores and results | A student endpoint for their own marks | No endpoint exists |

## C. Partial pages

| Page | Working | Pending |
|---|---|---|
| Register admin, Feedback | Create feedback form | List of forms, publish, responses (see API status above) |
| Lecturer, Recordings | List, add link, delete | Publish |
| Lecturer, Assignments | List, create, edit, delete | Publish, submissions, evaluation |
| Lecturer, Mock interviews | List, schedule, edit | Results |
| Student, Assignments | List | Submit, own marks |
| Register admin, QR scanner | Camera and manual scan | Manual attendance |

## D. Not used

| Backend file | Reason |
|---|---|
| `controllers/auditController.js` | No route mounted |
| `controllers/kycController.js` | No route mounted |
| `controllers/userController.js` | No route mounted |
| `controllers/batchController.js`, `courseController.js`, `enrollmentController.js` | No route mounted |
| `controllers/jobController.js` | No route mounted |
| `controllers/submissionController.js`, `taskController.js` | Empty files |
