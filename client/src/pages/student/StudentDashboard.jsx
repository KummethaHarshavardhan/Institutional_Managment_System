import { ClipboardList, Video, GraduationCap, MessageSquare, Bell, QrCode, CalendarCheck } from 'lucide-react';
import DashboardOverview from '../shared/DashboardOverview';
import { assignmentService } from '../../services/assignmentService';
import { recordingService } from '../../services/recordingService';
import { mockInterviewService } from '../../services/mockInterviewService';
import { feedbackService } from '../../services/feedbackService';
import { notificationService } from '../../services/notificationService';
import { ROLES } from '../../config/constants';

export default function StudentDashboard() {
  const stats = [
    { key: 'assignments', label: 'Assignments', icon: ClipboardList, tone: 'blue', load: () => assignmentService.list().then((r) => r.assignments.length) },
    { key: 'recordings', label: 'Class recordings', icon: Video, tone: 'teal', load: () => recordingService.list().then((r) => r.recordings.length) },
    { key: 'interviews', label: 'Mock interviews', icon: GraduationCap, tone: 'indigo', load: () => mockInterviewService.list().then((r) => r.interviews.length) },
    { key: 'feedback', label: 'Open feedback forms', icon: MessageSquare, tone: 'green', load: () => feedbackService.listForStudent().then((r) => r.forms.length) },
    { key: 'unread', label: 'Unread notifications', icon: Bell, tone: 'amber', load: () => notificationService.list({ limit: 1 }).then((r) => r.unreadCount) },
  ];

  const quickLinks = [
    { label: 'Assignments', to: '/student/assignments', description: 'View your assignments', icon: ClipboardList },
    { label: 'Class recordings', to: '/student/recordings', description: 'Watch published recordings', icon: Video },
    { label: 'Mock interviews', to: '/student/mock-interviews', description: 'Your schedule and Meet links', icon: GraduationCap },
    { label: 'Feedback forms', to: '/student/feedback', description: 'Share your feedback', icon: MessageSquare },
    { label: 'My QR code', to: '/student/qr', description: 'For attendance (API pending)', icon: QrCode },
    { label: 'My attendance', to: '/student/attendance', description: 'History and summary (API pending)', icon: CalendarCheck },
  ];

  return (
    <DashboardOverview
      role={ROLES.STUDENT}
      title="Student dashboard"
      subtitle="Your classes, assignments, interviews and feedback."
      stats={stats}
      quickLinks={quickLinks}
    />
  );
}
