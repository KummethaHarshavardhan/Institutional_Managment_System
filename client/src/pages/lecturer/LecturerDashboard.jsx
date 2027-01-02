import { ClipboardList, Video, GraduationCap, CalendarCheck, Bell, Layers, Briefcase } from 'lucide-react';
import DashboardOverview from '../shared/DashboardOverview';
import { assignmentService } from '../../services/assignmentService';
import { recordingService } from '../../services/recordingService';
import { mockInterviewService } from '../../services/mockInterviewService';
import { attendanceService } from '../../services/attendanceService';
import { notificationService } from '../../services/notificationService';
import { todayInIndia } from '../../utils/formatters';
import { ROLES } from '../../config/constants';

export default function LecturerDashboard() {
  const stats = [
    { key: 'assignments', label: 'My assignments', icon: ClipboardList, tone: 'blue', load: () => assignmentService.list().then((r) => r.assignments.length) },
    { key: 'recordings', label: 'My recordings', icon: Video, tone: 'teal', load: () => recordingService.list().then((r) => r.recordings.length) },
    { key: 'interviews', label: 'Mock interviews', icon: GraduationCap, tone: 'indigo', load: () => mockInterviewService.list().then((r) => r.interviews.length) },
    { key: 'attendance', label: 'Attendance today', icon: CalendarCheck, tone: 'green', hint: 'In your batches (IST)', load: () => attendanceService.listRecords({ date: todayInIndia() }).then((r) => r.attendance.length) },
    { key: 'unread', label: 'Unread notifications', icon: Bell, tone: 'amber', load: () => notificationService.list({ limit: 1 }).then((r) => r.unreadCount) },
  ];

  const quickLinks = [
    { label: 'Assignments', to: '/lecturer/assignments', description: 'Create and edit assignments', icon: ClipboardList },
    { label: 'Recordings', to: '/lecturer/recordings', description: 'Add class recording links', icon: Video },
    { label: 'Mock interviews', to: '/lecturer/mock-interviews', description: 'Schedule with Meet links', icon: GraduationCap },
    { label: 'Attendance', to: '/lecturer/attendance', description: 'Records for your batches', icon: CalendarCheck },
    { label: 'Assigned batches', to: '/lecturer/batches', description: 'Batch list (API pending)', icon: Layers },
    { label: 'Jobs & tasks', to: '/lecturer/jobs', description: 'Share opportunities (API pending)', icon: Briefcase },
  ];

  return (
    <DashboardOverview
      role={ROLES.LECTURER}
      title="Lecturer dashboard"
      subtitle="Your batches, assignments, recordings and interviews."
      stats={stats}
      quickLinks={quickLinks}
    />
  );
}
