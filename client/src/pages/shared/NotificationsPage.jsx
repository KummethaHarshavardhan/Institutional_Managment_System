import { useState } from 'react';
import { CheckCheck, Trash2 } from 'lucide-react';
import { notificationService } from '../../services/notificationService';
import useFetch from '../../hooks/useFetch';
import useToast from '../../hooks/useToast';
import PageHeader from '../../components/common/PageHeader';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import StatusBadge from '../../components/common/StatusBadge';
import EmptyState from '../../components/common/EmptyState';
import Loader from '../../components/common/Loader';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import Pagination from '../../components/tables/Pagination';
import Alert from '../../components/common/Alert';
import { formatDateTime } from '../../utils/formatters';
import { getErrorMessage } from '../../utils/errorHandler';

const PAGE_SIZE = 10;

export default function NotificationsPage() {
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [busy, setBusy] = useState(false);
  const { notify } = useToast();

  const params = { page, limit: PAGE_SIZE };
  if (filter === 'unread') params.isRead = false;

  const { data, error, loading, reload } = useFetch(
    () => notificationService.list(params),
    [page, filter]
  );

  const run = async (action, success) => {
    setBusy(true);
    try {
      await action();
      notify(success);
      reload();
    } catch (err) {
      notify(getErrorMessage(err), 'error');
    } finally {
      setBusy(false);
    }
  };

  const markRead = (item) => run(() => notificationService.markRead(item._id), 'Marked as read');
  const markAll = () => run(() => notificationService.markAllRead(), 'All notifications marked as read');
  const confirmDelete = () => run(
    () => notificationService.remove(pendingDelete._id),
    'Notification deleted'
  ).finally(() => setPendingDelete(null));

  return (
    <>
      <PageHeader
        title="Notifications"
        subtitle="Updates about assignments, interviews, attendance and feedback."
        actions={<Button variant="secondary" icon={CheckCheck} onClick={markAll} loading={busy} disabled={!data?.unreadCount}>Mark all read</Button>}
      />

      <div className="segmented" role="tablist">
        {['all', 'unread'].map((key) => (
          <button key={key} type="button" role="tab" aria-selected={filter === key}
            className={filter === key ? 'active' : ''} onClick={() => { setFilter(key); setPage(1); }}>
            {key === 'all' ? 'All' : `Unread (${data?.unreadCount ?? 0})`}
          </button>
        ))}
      </div>

      <Card padded={false}>
        {loading && <div className="pad"><Loader label="Loading notifications…" /></div>}
        {error && <div className="pad"><Alert tone="error">{error}</Alert></div>}
        {!loading && !error && data?.notifications?.length === 0 && (
          <EmptyState title="No notifications" message="New updates will appear here." />
        )}
        {!loading && !error && data?.notifications?.length > 0 && (
          <ul className="notification-page-list">
            {data.notifications.map((item) => (
              <li key={item._id} className={item.isRead ? '' : 'unread'}>
                <div className="notif-main">
                  <div className="notif-title">
                    <strong>{item.title}</strong>
                    {!item.isRead && <StatusBadge tone="info">New</StatusBadge>}
                  </div>
                  <p>{item.message}</p>
                  <small>{formatDateTime(item.createdAt)}</small>
                </div>
                <div className="notif-actions">
                  {!item.isRead && <Button variant="ghost" size="sm" onClick={() => markRead(item)} disabled={busy}>Mark read</Button>}
                  <Button variant="ghost" size="sm" icon={Trash2} onClick={() => setPendingDelete(item)} disabled={busy}>Delete</Button>
                </div>
              </li>
            ))}
          </ul>
        )}

        {data && <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />}
      </Card>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete notification?"
        message="This notification will be removed from your list. This cannot be undone."
        confirmLabel="Delete"
        loading={busy}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </>
  );
}
