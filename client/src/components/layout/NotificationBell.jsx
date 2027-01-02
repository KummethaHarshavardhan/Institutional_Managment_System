import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell } from 'lucide-react';
import { notificationService } from '../../services/notificationService';
import { formatDateTime } from '../../utils/formatters';
import useToast from '../../hooks/useToast';
import { getErrorMessage } from '../../utils/errorHandler';

const POLL_MS = 60000;

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [data, setData] = useState({ notifications: [], unreadCount: 0 });
  const { notify } = useToast();
  const wrapRef = useRef(null);

  const load = async () => {
    try {
      const res = await notificationService.list({ limit: 6 });
      setData(res);
    } catch (error) {
      // Silent on polling; surface only if the user opened the panel.
      if (open) notify(getErrorMessage(error), 'error');
    }
  };

  useEffect(() => {
    load();
    const timer = setInterval(load, POLL_MS);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onClick = (event) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [open]);

  const markAllRead = async () => {
    try {
      await notificationService.markAllRead();
      notify('All notifications marked as read');
      load();
    } catch (error) {
      notify(getErrorMessage(error), 'error');
    }
  };

  return (
    <div className="notification-wrap" ref={wrapRef}>
      <button type="button" className="icon-btn bell" onClick={() => setOpen((v) => !v)} aria-label={`Notifications, ${data.unreadCount} unread`}>
        <Bell size={19} />
        {data.unreadCount > 0 && <span className="bell-count">{data.unreadCount > 99 ? '99+' : data.unreadCount}</span>}
      </button>

      {open && (
        <div className="dropdown notification-panel scale-in">
          <div className="dropdown-head">
            <strong>Notifications</strong>
            {data.unreadCount > 0 && <button type="button" className="link-btn" onClick={markAllRead}>Mark all read</button>}
          </div>
          {data.notifications.length === 0 ? (
            <p className="dropdown-empty">You're all caught up.</p>
          ) : (
            <ul className="notification-list">
              {data.notifications.map((item) => (
                <li key={item._id} className={item.isRead ? '' : 'unread'}>
                  <strong>{item.title}</strong>
                  <p>{item.message}</p>
                  <small>{formatDateTime(item.createdAt)}</small>
                </li>
              ))}
            </ul>
          )}
          <Link to="/notifications" className="dropdown-footer" onClick={() => setOpen(false)}>View all notifications</Link>
        </div>
      )}
    </div>
  );
}
