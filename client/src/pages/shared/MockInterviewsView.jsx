import { useMemo, useState } from 'react';
import { CalendarClock, ExternalLink } from 'lucide-react';
import useFetch from '../../hooks/useFetch';
import useAuth from '../../hooks/useAuth';
import { mockInterviewService } from '../../services/mockInterviewService';
import PageHeader from '../../components/common/PageHeader';
import Card from '../../components/common/Card';
import StatusBadge from '../../components/common/StatusBadge';
import SearchBar from '../../components/common/SearchBar';
import DataTable from '../../components/tables/DataTable';
import { formatDateTime, matchesQuery } from '../../utils/formatters';

const STATUS_TONE = { scheduled: 'info', completed: 'success', cancelled: 'danger', absent: 'danger', rescheduled: 'warning' };

// Student view: own interview schedule and Meet links.
export default function MockInterviewsView() {
  const { user } = useAuth();
  const { data, error, loading } = useFetch(() => mockInterviewService.list());
  const [query, setQuery] = useState('');

  const interviews = data?.interviews || [];
  const filtered = useMemo(
    () => interviews.filter((i) => matchesQuery(query, [i.title, i.topic, i.batch?.batchName])),
    [interviews, query]
  );

  const myStatus = (interview) => {
    const entry = interview.selectedStudents?.find((s) => (s.student?._id || s.student) === user.id);
    return entry?.status;
  };

  const columns = [
    { key: 'title', label: 'Interview', render: (i) => (
      <div><strong>{i.title}</strong>{i.topic && <small className="muted block">{i.topic}</small>}</div>
    ) },
    { key: 'batch', label: 'Batch', render: (i) => i.batch?.batchName || '—' },
    { key: 'scheduledAt', label: 'When', render: (i) => (
      <span className="cell-icon"><CalendarClock size={15} />{formatDateTime(i.scheduledAt)}</span>
    ) },
    { key: 'duration', label: 'Duration', render: (i) => `${i.duration ?? 30} min` },
  ];

  columns.push(
      { key: 'lecturer', label: 'Lecturer', render: (i) => i.lecturer?.name || '—' },
      { key: 'mine', label: 'My status', render: (i) => {
        const status = myStatus(i);
        return status ? <StatusBadge tone={STATUS_TONE[status] || 'neutral'}>{status}</StatusBadge> : '—';
      } },
      { key: 'meet', label: 'Join', render: (i) => (
        i.meetLink
          ? <a className="link-btn" href={i.meetLink} target="_blank" rel="noreferrer"><ExternalLink size={14} /> Google Meet</a>
          : <span className="muted">Link not added</span>
      ) },
  );

  return (
    <>
      <PageHeader title="Mock interviews" subtitle="Your scheduled mock interviews and Meet links." />

      <Card padded={false}>
        <div className="toolbar">
          <SearchBar value={query} onChange={setQuery} placeholder="Search by title, topic or batch" />
          <span className="muted small">{filtered.length} of {interviews.length}</span>
        </div>
        <div className="table-pad">
          <DataTable columns={columns} rows={filtered} loading={loading} error={error} emptyTitle="No interviews scheduled" emptyMessage="Scheduled mock interviews will appear here." />
        </div>
      </Card>
    </>
  );
}
