import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import RoleRoute from './RoleRoute';
import RoleHomeRedirect from './RoleHomeRedirect';
import DashboardLayout from '../components/layout/DashboardLayout';
import PublicLayout from '../components/layout/PublicLayout';
import Loader from '../components/common/Loader';
import { ROLES } from '../config/constants';
import LoginPage from '../pages/auth/LoginPage';
import ForgotPassword from '../pages/auth/ForgotPassword';
import ChangePassword from '../pages/auth/ChangePassword';
import ProfilePage from '../pages/shared/ProfilePage';
import SettingsPage from '../pages/shared/SettingsPage';
import NotificationsPage from '../pages/shared/NotificationsPage';
import UnauthorizedPage from '../pages/shared/UnauthorizedPage';
import NotFoundPage from '../pages/shared/NotFoundPage';
import RegisterAdminDashboard from '../pages/registerAdmin/RegisterAdminDashboard';
import RaRegistrationPage from '../pages/registerAdmin/RegistrationPage';
import RaKycPage from '../pages/registerAdmin/KycPage';
import RaAttendancePage from '../pages/registerAdmin/AttendancePage';
import RaFeedbackPage from '../pages/registerAdmin/FeedbackPage';
import StudentDashboard from '../pages/student/StudentDashboard';
import StudentAttendancePage from '../pages/student/AttendancePage';
import StudentQrCodePage from '../pages/student/QrCodePage';
import StudentRecordingsPage from '../pages/student/RecordingsPage';
import StudentAssignmentsPage from '../pages/student/AssignmentsPage';
import StudentInterviewsPage from '../pages/student/InterviewsPage';
import StudentFeedbackPage from '../pages/student/FeedbackPage';
import StudentJobsPage from '../pages/student/JobsPage';
import StudentActivityPage from '../pages/student/ActivityPage';
// The QR page loads the camera library only when opened.
const QrAttendancePage = lazy(() => import('../pages/registerAdmin/QrAttendancePage'));

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/unauthorized" element={<UnauthorizedPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/" element={<RoleHomeRedirect />} />
          <Route path="/change-password" element={<ChangePassword />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />

          <Route element={<RoleRoute roles={[ROLES.REGISTER_ADMIN]} />}>
            <Route path="/register-admin" element={<RegisterAdminDashboard />} />
            <Route path="/register-admin/students" element={<RaRegistrationPage />} />
            <Route path="/register-admin/kyc" element={<RaKycPage />} />
            <Route path="/register-admin/scanner" element={<Suspense fallback={<Loader label="Loading scanner…" />}><QrAttendancePage /></Suspense>} />
            <Route path="/register-admin/attendance" element={<RaAttendancePage />} />
            <Route path="/register-admin/feedback" element={<RaFeedbackPage />} />
          </Route>

          <Route element={<RoleRoute roles={[ROLES.STUDENT]} />}>
            <Route path="/student" element={<StudentDashboard />} />
            <Route path="/student/attendance" element={<StudentAttendancePage />} />
            <Route path="/student/qr" element={<StudentQrCodePage />} />
            <Route path="/student/recordings" element={<StudentRecordingsPage />} />
            <Route path="/student/assignments" element={<StudentAssignmentsPage />} />
            <Route path="/student/mock-interviews" element={<StudentInterviewsPage />} />
            <Route path="/student/feedback" element={<StudentFeedbackPage />} />
            <Route path="/student/jobs" element={<StudentJobsPage />} />
            <Route path="/student/activity" element={<StudentActivityPage />} />
          </Route>
        </Route>
      </Route>
    </Routes>
  );
}
