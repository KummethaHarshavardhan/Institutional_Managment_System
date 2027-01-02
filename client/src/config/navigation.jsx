// Sidebar navigation per role.
// status: 'ready'       -> page is connected to working backend endpoints
//         'partial'     -> page works, some actions wait for backend APIs
//         'placeholder' -> page shows the backend API that is still required
import { LayoutDashboard, UserCog, Users, ClipboardList, QrCode, CalendarCheck, MessageSquare, Bell, Briefcase, Activity, UserRound, GraduationCap, ScanLine, FileCheck2, Library, Settings } from 'lucide-react';
import { ROLES } from './constants';

export const NAVIGATION = {
  [ROLES.REGISTER_ADMIN]: [
    { label: 'Dashboard', path: '/register-admin', icon: LayoutDashboard, end: true, status: 'ready' },
    { label: 'Students', path: '/register-admin/students', icon: Users, status: 'placeholder' },
    { label: 'KYC Verification', path: '/register-admin/kyc', icon: FileCheck2, status: 'placeholder' },
    { label: 'QR Scanner', path: '/register-admin/scanner', icon: ScanLine, status: 'partial' },
    { label: 'Attendance Records', path: '/register-admin/attendance', icon: CalendarCheck, status: 'ready' },
    { label: 'Feedback', path: '/register-admin/feedback', icon: MessageSquare, status: 'partial' },
  ],
  [ROLES.STUDENT]: [
    { label: 'Dashboard', path: '/student', icon: LayoutDashboard, end: true, status: 'ready' },
    { label: 'My Attendance', path: '/student/attendance', icon: CalendarCheck, status: 'placeholder' },
    { label: 'My QR Code', path: '/student/qr', icon: QrCode, status: 'placeholder' },
    { label: 'Class Recordings', path: '/student/recordings', icon: Library, status: 'ready' },
    { label: 'Assignments', path: '/student/assignments', icon: ClipboardList, status: 'partial' },
    { label: 'Mock Interviews', path: '/student/mock-interviews', icon: GraduationCap, status: 'ready' },
    { label: 'Feedback Forms', path: '/student/feedback', icon: MessageSquare, status: 'ready' },
    { label: 'Jobs & Tasks', path: '/student/jobs', icon: Briefcase, status: 'placeholder' },
    { label: 'Activity', path: '/student/activity', icon: Activity, status: 'placeholder' },
  ],
};

// Shared items shown at the bottom of every role's sidebar.
export const SHARED_NAVIGATION = [
  { label: 'Notifications', path: '/notifications', icon: Bell, status: 'ready' },
  { label: 'My Profile', path: '/profile', icon: UserRound, status: 'ready' },
  { label: 'Settings', path: '/settings', icon: Settings, status: 'ready' },
  { label: 'Change Password', path: '/change-password', icon: UserCog, status: 'ready' },
];
