import { ScanLine, CalendarCheck, Bell, MessageSquare, Users, FileCheck2 } from 'lucide-react';
import DashboardOverview from '../shared/DashboardOverview';
import { attendanceService } from '../../services/attendanceService';
import { notificationService } from '../../services/notificationService';
import { todayInIndia } from '../../utils/formatters';
import { ROLES } from '../../config/constants';

export default function RegisterAdminDashboard() {
  const stats = [
    { key: 'today', label: 'Attendance today', icon: CalendarCheck, tone: 'green', hint: 'In your branches (IST)', load: () => attendanceService.listRecords({ date: todayInIndia() }).then((r) => r.attendance.length) },
    { key: 'total', label: 'Attendance records', icon: ScanLine, tone: 'blue', hint: 'All dates in your branches', load: () => attendanceService.listRecords().then((r) => r.attendance.length) },
    { key: 'unread', label: 'Unread notifications', icon: Bell, tone: 'amber', load: () => notificationService.list({ limit: 1 }).then((r) => r.unreadCount) },
  ];

  const quickLinks = [
    { label: 'QR scanner', to: '/register-admin/scanner', description: 'Mark attendance from student QR codes', icon: ScanLine },
    { label: 'Attendance records', to: '/register-admin/attendance', description: 'Filter by date or batch', icon: CalendarCheck },
    { label: 'Feedback forms', to: '/register-admin/feedback', description: 'Create feedback for batches', icon: MessageSquare },
    { label: 'Students', to: '/register-admin/students', description: 'Student registration (API pending)', icon: Users },
    { label: 'KYC verification', to: '/register-admin/kyc', description: 'Review documents (API pending)', icon: FileCheck2 },
  ];

  return (
    <DashboardOverview
      role={ROLES.REGISTER_ADMIN}
      title="Register admin dashboard"
      subtitle="Attendance and student operations for your assigned branches."
      stats={stats}
      quickLinks={quickLinks}
    />
  );
}
