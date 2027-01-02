import { useMemo, useState } from 'react';
import { ExternalLink, Video } from 'lucide-react';
import useFetch from '../../hooks/useFetch';
import { recordingService } from '../../services/recordingService';
import PageHeader from '../../components/common/PageHeader';
import Card from '../../components/common/Card';
import SearchBar from '../../components/common/SearchBar';
import DataTable from '../../components/tables/DataTable';
import { formatDate, matchesQuery } from '../../utils/formatters';

// Student view: watch published recordings.
export default function RecordingsView() {
  const { data, error, loading } = useFetch(() => recordingService.list());
  const [query, setQuery] = useState('');

  const recordings = data?.recordings || [];
  const filtered = useMemo(
    () => recordings.filter((r) => matchesQuery(query, [r.title, r.course?.courseName, r.batch?.batchName])),
    [recordings, query]
  );
  const columns = [
    { key: 'title', label: 'Recording', render: (r) => (
      <div className="cell-icon"><Video size={16} /><div><strong>{r.title}</strong>{r.description && <small className="muted block">{r.description}</small>}</div></div>
    ) },
    { key: 'course', label: 'Course', render: (r) => r.course?.courseName || '—' },
    { key: 'batch', label: 'Batch', render: (r) => r.batch?.batchName || '—' },
    { key: 'lecturer', label: 'Lecturer', render: (r) => r.lecturer?.name || '—' },
    { key: 'uploadedAt', label: 'Uploaded', render: (r) => formatDate(r.uploadedAt || r.createdAt) },
    { key: 'duration', label: 'Length', render: (r) => (r.duration ? `${r.duration} min` : '—') },
    { key: 'link', label: 'Watch', render: (r) => (
      r.videoUrl
        ? <a className="link-btn" href={r.videoUrl} target="_blank" rel="noreferrer"><ExternalLink size={14} /> Open</a>
        : '—'
    ) },
  ];

  return (
    <>
      <PageHeader title="Class recordings" subtitle="Recordings for your batches." />

      <Card padded={false}>
        <div className="toolbar">
          <SearchBar value={query} onChange={setQuery} placeholder="Search by title, course or batch" />
          <span className="muted small">{filtered.length} of {recordings.length}</span>
        </div>
        <div className="table-pad">
          <DataTable columns={columns} rows={filtered} loading={loading} error={error} emptyTitle="No recordings yet" emptyMessage="Recordings will appear here when lecturers publish them." />
        </div>
      </Card>
    </>
  );
}
