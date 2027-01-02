// DEMO sign-in. Nothing is sent to a server.
import { mockResponse, mockError } from './api';

const SESSION_KEY = 'growtech_rs_session';

// The only two accounts that work in this demo.
const DEMO_USERS = [
  { id: '30000000000000000000000a', email: 'registeradmin@growtech.demo', password: 'Register@123', name: 'Demo Register Admin', role: 'register_admin', status: 'active', phone: '90000 00003', branchIds: ['b1'], createdAt: '2026-03-01T09:00:00Z', lastLoginAt: new Date().toISOString(), mustChangePassword: false },
  { id: '500000000000000000000001', email: 'student@growtech.demo', password: 'Student@123', name: 'Anita Rao', role: 'student', status: 'active', phone: '90000 00004', branchIds: ['b1'], createdAt: '2026-06-01T09:00:00Z', lastLoginAt: new Date().toISOString(), mustChangePassword: false },
];

// Passwords changed during this visit (forgotten when the page is refreshed).
const changedPasswords = {};

const publicUser = ({ password, ...user }) => user;

export const authService = {
  // Reads who is signed in, so a page refresh does not log you out.
  getStoredUser: () => {
    const email = localStorage.getItem(SESSION_KEY);
    const found = DEMO_USERS.find((u) => u.email === email);
    return found ? publicUser(found) : null;
  },

  login: (email, password) => {
    const found = DEMO_USERS.find((u) => u.email === email.toLowerCase());
    if (!found || password !== (changedPasswords[found.email] || found.password)) {
      return mockError('Invalid email or password.');
    }
    localStorage.setItem(SESSION_KEY, found.email);
    return mockResponse({ user: publicUser(found) });
  },

  getMe: () => mockResponse({ user: authService.getStoredUser() }),

  changePassword: (oldPassword, newPassword) => {
    const user = authService.getStoredUser();
    const found = DEMO_USERS.find((u) => u.email === user?.email);
    if (!found || oldPassword !== (changedPasswords[found.email] || found.password)) {
      return mockError('Current password is incorrect.');
    }
    changedPasswords[found.email] = newPassword;
    return mockResponse({});
  },

  logout: () => localStorage.removeItem(SESSION_KEY),
};
