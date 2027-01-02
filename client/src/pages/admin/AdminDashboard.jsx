import { ClipboardList, Video, GraduationCap, CalendarCheck, Bell, Building2, UserCog, Users, Activity } from 'lucide-react';
import DashboardOverview from '../shared/DashboardOverview';
import { assignmentService } from '../../services/assignmentService';
import { recordingService } from '../../services/recordingService';
import { mockInterviewService } from '../../services/mockInterviewService';
import { attendanceService } from '../../services/attendanceService';
import { notificationService } from '../../services/notificationService';
import { todayInIndia } from '../../utils/formatters';
import { ROLES } from '../../config/constants';

export default function AdminDashboard() {
  const stats = [
    { key: 'assignments', label: 'Assignments', icon: ClipboardList, tone: 'blue', load: () => assignmentService.list().then((r) => r.assignments.length) },
    { key: 'recordings', label: 'Recordings', icon: Video, tone: 'teal', load: () => recordingService.list().then((r) => r.recordings.length) },
    { key: 'interviews', label: 'Mock interviews', icon: GraduationCap, tone: 'indigo', load: () => mockInterviewService.list().then((r) => r.interviews.length) },
    { key: 'attendance', label: 'Attendance today', icon: CalendarCheck, tone: 'green', hint: 'Records dated today (IST)', load: () => attendanceService.listRecords({ date: todayInIndia() }).then((r) => r.attendance.length) },
    { key: 'unread', label: 'Unread notifications', icon: Bell, tone: 'amber', load: () => notificationService.list({ limit: 1 }).then((r) => r.unreadCount) },
  ];

  const quickLinks = [
    { label: 'Attendance records', to: '/admin/attendance', description: 'Review scans across all branches', icon: Activity },
    { label: 'Assignments', to: '/admin/assignments', description: 'Track assignments by batch', icon: ClipboardList },
    { label: 'Recordings', to: '/admin/recordings', description: 'Browse class recordings', icon: Video },
    { label: 'Branches', to: '/admin/branches', description: 'Branch setup (API pending)', icon: Building2 },
    { label: 'Lecturers', to: '/admin/lecturers', description: 'Manage lecturer accounts (API pending)', icon: Users },
    { label: 'Register admins', to: '/admin/register-admins', description: 'Manage branch staff (API pending)', icon: UserCog },
  ];

  return (
    <DashboardOverview
      role={ROLES.ADMIN}
      title="Admin dashboard"
      subtitle="Institution-wide overview. Figures come directly from the backend."
      stats={stats}
      quickLinks={quickLinks}
    />
  );
}
