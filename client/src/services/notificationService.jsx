// Demo notifications (no backend).
import { mockResponse } from './api';
import { demo } from './demoData';

export const notificationService = {
  list: ({ page = 1, limit = 10, isRead } = {}) => {
    const matching = demo.notifications.filter((n) => isRead === undefined || n.isRead === isRead);
    return mockResponse({
      notifications: matching.slice((page - 1) * limit, page * limit),
      unreadCount: demo.notifications.filter((n) => !n.isRead).length,
      page,
      totalPages: Math.max(1, Math.ceil(matching.length / limit)),
    });
  },
  markRead: (id) => {
    demo.notifications = demo.notifications.map((n) => (n._id === id ? { ...n, isRead: true } : n));
    return mockResponse({});
  },
  markAllRead: () => {
    demo.notifications = demo.notifications.map((n) => ({ ...n, isRead: true }));
    return mockResponse({});
  },
  remove: (id) => {
    demo.notifications = demo.notifications.filter((n) => n._id !== id);
    return mockResponse({});
  },
};
