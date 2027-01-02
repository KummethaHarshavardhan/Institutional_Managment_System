# GROW Tech: Institute Management System Frontend

React + Vite frontend for the IMS backend, with Admin, Register Admin, Lecturer and Student portals.

## Run

```bash
npm install
cp .env.example .env     # Windows: copy .env.example .env
npm run dev              # http://localhost:5173
npm run build            # production build in dist/
```

Set `VITE_API_BASE_URL` in `.env` to your backend URL, ending in `/api`, and restart the dev server.

## How it works (for viva)

1. `main.jsx` wraps the app in the router, theme, toast and auth providers.
2. `routes/AppRoutes.jsx` lists every URL. `ProtectedRoute` checks login, `RoleRoute` checks the role.
3. `DashboardLayout` draws the header, sidebar and footer once; pages appear in its `<Outlet />`.
4. `config/navigation.jsx` decides which sidebar items each role sees.
5. Pages call `services/`, which use the single Axios instance in `services/api.jsx`.
6. The login token is stored in `localStorage` as `ims_access_token`. Passwords are never stored.
7. Role pages are small files that reuse the screens in `pages/shared/`, so no code is repeated.

## Folders

```
src/
    App.jsx, main.jsx
src/components/common/
    Alert.jsx, Button.jsx, Card.jsx, ConfirmDialog.jsx, EmptyState.jsx, Loader.jsx, Modal.jsx, PageHeader.jsx, PendingNotice.jsx, SearchBar.jsx, StatCard.jsx, StatusBadge.jsx, ThemeToggle.jsx, Toast.jsx
src/components/forms/
    FormActions.jsx, FormField.jsx, InputField.jsx, SelectField.jsx, TextArea.jsx
src/components/layout/
    DashboardLayout.jsx, Footer.jsx, Header.jsx, NotificationBell.jsx, ProfileMenu.jsx, PublicLayout.jsx, Sidebar.jsx
src/components/tables/
    DataTable.jsx, Pagination.jsx
src/config/
    constants.jsx, env.jsx, navigation.jsx, placeholders.jsx
src/context/
    AuthContext.jsx, ThemeContext.jsx, ToastContext.jsx
src/hooks/
    useAuth.jsx, useFetch.jsx, useLogout.jsx, useTheme.jsx, useToast.jsx
src/pages/admin/
    AdminDashboard.jsx, AssignmentsPage.jsx, AttendancePage.jsx, BatchesPage.jsx, BranchesPage.jsx, CoursesPage.jsx, FeedbackPage.jsx, InterviewsPage.jsx, LecturersPage.jsx, RecordingsPage.jsx, RegisterAdminsPage.jsx
src/pages/auth/
    ChangePassword.jsx, ForgotPassword.jsx, LoginPage.jsx
src/pages/lecturer/
    AssignmentsPage.jsx, AttendancePage.jsx, BatchesPage.jsx, InterviewsPage.jsx, JobsPage.jsx, LecturerDashboard.jsx, RecordingsPage.jsx, StudentsPage.jsx
src/pages/registerAdmin/
    AttendancePage.jsx, FeedbackPage.jsx, KycPage.jsx, QrAttendancePage.jsx, RegisterAdminDashboard.jsx, RegistrationPage.jsx
src/pages/shared/
    AssignmentsView.jsx, AttendanceRecordsView.jsx, DashboardOverview.jsx, FeedbackView.jsx, MockInterviewsView.jsx, NotFoundPage.jsx, NotificationsPage.jsx, PlaceholderPage.jsx, ProfilePage.jsx, RecordingsView.jsx, SettingsPage.jsx, UnauthorizedPage.jsx
src/pages/student/
    ActivityPage.jsx, AssignmentsPage.jsx, AttendancePage.jsx, FeedbackPage.jsx, InterviewsPage.jsx, JobsPage.jsx, QrCodePage.jsx, RecordingsPage.jsx, StudentDashboard.jsx
src/routes/
    AppRoutes.jsx, ProtectedRoute.jsx, RoleHomeRedirect.jsx, RoleRoute.jsx
src/services/
    adminService.jsx, api.jsx, assignmentService.jsx, attendanceService.jsx, authService.jsx, feedbackService.jsx, lecturerService.jsx, mockInterviewService.jsx, notificationService.jsx, recordingService.jsx, registerAdminService.jsx, studentService.jsx
src/styles/
    auth.css, components.css, dashboard.css, global.css, layout.css, responsive.css, variables.css
src/utils/
    errorHandler.jsx, formatters.jsx, validators.jsx
```

## Old file to new file

| Old | New |
|---|---|
| `*.js` (services, config, hooks) | same name, `.jsx` |
| `utils/errors.js`, `format.js`, `forms.js` | `errorHandler.jsx`, `formatters.jsx`, `validators.jsx` |
| `App.jsx` route table | `routes/AppRoutes.jsx` |
| `Topbar.jsx` | `Header.jsx` |
| `Badge`, `SearchInput`, `LoadingBlock` | `StatusBadge`, `SearchBar`, `Loader` |
| `IntegrationPlaceholder` | `PendingNotice` |
| `ChangePasswordPage`, `QrScannerPage` | `ChangePassword`, `QrAttendancePage` |
| 7 stylesheets + `index.css` | 7 new stylesheets imported in `main.jsx` |

The `npm` scripts pass `--config vite.config.jsx` because Vite does not find a `.jsx` config by itself.

Forgot password has no backend API, so that page asks the user to contact the administrator.
API status is in `docs/API_INTEGRATION.md`.

## Known backend issues

The backend zip cannot start as it is. The frontend was written against the routes and
controllers as they exist, and these issues must be fixed on the backend side. **The backend
has not been changed**, as requested.

1. **Folder typos.** Route files import from `middleware/`, but the folder is `middeleware/`.
   Controllers import from `utils/`, but the folder is `utills/`.
2. **Missing controllers.** `routes/adminRoutes.js`, `lecturerRoutes.js`, `registerAdminRoutes.js`
   and `studentRoutes.js` import `adminController.js`, `lecturerController.js`,
   `registerAdminController.js` and `studentController.js`. None of these files exist.
3. **Import style mismatch.** Most routes import `{ authMiddleware }` and `{ roleMiddleware }` as
   named exports, but those files only export a default. Node will refuse to start.
4. **Handler names do not match exports.** Examples: `getAttendanceRecords` (route) vs
   `getAttendance` (controller); `submitAssignment`, `evaluateSubmission`, `getSubmissions`,
   `getAssignmentById` are routed but not exported; `createFeedback` vs `createFeedbackForm`;
   `markAsRead` vs `markNotificationRead`.
5. **QR generation is broken.** `GET /attendance/my-qr` reads `req.body.batchId`, but a GET has no
   body. The controller also needs `process.env.QR_SECRET`, which is **not in the backend `.env`**.
   No endpoint gives a student their batch ID.
6. **Recording upload ignores the file.** The route uses multer (field `recording`), but the
   controller reads `videoUrl` from the body and never stores the file. The frontend sends a link.
7. **Feedback responses route parameter.** The route is `/:id/responses`, but the controller reads
   `req.params.formId`, so it always fails.
8. **Feedback list.** `GET /feedback` returns forms for students only, so admins and register
   admins cannot list their forms.
9. **Publish routes are missing.** `publishAssignment`, `publishRecording`, `publishFeedbackForm`
   and `publishJob` exist in controllers but have no routes. Everything created stays a draft.
10. **Unmounted controllers.** `userController`, `batchController`, `courseController`,
    `enrollmentController`, `jobController`, `kycController` and `auditController` are not
    routed, so batches, courses, enrollments, jobs, KYC and audit logs have no API.
11. **Dependencies.** `server.js` imports `cors` and `helmet`, but neither is in `package.json`.
12. **Connection string.** The backend `.env` has `Mongo_URL=Mongo_URL=...`, which produces an
    invalid value.
13. **Session length.** Access tokens expire after 15 minutes and there is no refresh endpoint.
    Users must sign in again after that.
14. **Empty files.** `submissionController.js` and `taskController.js` are empty.


## Git

```bash
git init
git add .
git commit -m "IMS frontend"
git branch -M main
git remote add origin <your-repo-url>
git push -u origin main
```
