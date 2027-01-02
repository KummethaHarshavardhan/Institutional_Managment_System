import { useMemo, useState } from 'react';
import useFetch from '../../hooks/useFetch';
import { assignmentService } from '../../services/assignmentService';
import PageHeader from '../../components/common/PageHeader';
import Card from '../../components/common/Card';
import StatusBadge from '../../components/common/StatusBadge';
import SearchBar from '../../components/common/SearchBar';
import DataTable from '../../components/tables/DataTable';
import PendingNotice from '../../components/common/PendingNotice';
import { formatDateTime, matchesQuery } from '../../utils/formatters';

// Student view: read-only list of assignments.
export default function AssignmentsView() {
  const { data, error, loading } = useFetch(() => assignmentService.list());
  const [query, setQuery] = useState('');
  const assignments = data?.assignments || [];
  const filtered = useMemo(
    () => assignments.filter((a) => matchesQuery(query, [a.title, a.course?.courseName, a.batch?.batchName])),
    [assignments, query]
  );

  const columns = [
    { key: 'title', label: 'Assignment', render: (a) => (
      <div><strong>{a.title}</strong>{a.description && <small className="muted block">{a.description}</small>}</div>
    ) },
    { key: 'course', label: 'Course', render: (a) => a.course?.courseName || '—' },
    { key: 'batch', label: 'Batch', render: (a) => a.batch?.batchName || '—' },
    { key: 'lecturer', label: 'Lecturer', render: (a) => a.lecturer?.name || '—' },
    { key: 'dueDate', label: 'Due', render: (a) => formatDateTime(a.dueDate) },
    { key: 'totalMarks', label: 'Marks', render: (a) => a.totalMarks ?? '—' },
    { key: 'status', label: 'Status', render: () => <StatusBadge tone="info">Assigned</StatusBadge> },
  ];

  return (
    <>
      <PageHeader title="Assignments" subtitle="Assignments for your batches." />

      <Card padded={false}>
        <div className="toolbar">
          <SearchBar value={query} onChange={setQuery} placeholder="Search by title, course or batch" />
          <span className="muted small">{filtered.length} of {assignments.length}</span>
        </div>
        <div className="table-pad">
          <DataTable
            columns={columns}
            rows={filtered}
            loading={loading}
            error={error}
            emptyTitle="No assignments yet"
            emptyMessage="Assignments for your batches will appear here."
          />
        </div>
      </Card>

      <div className="mt">
          <PendingNotice
            title="Submissions and results pending"
            endpoints={[
              { method: 'POST', path: '/api/assignments/:id/submit', status: 'Declared; handler name missing', note: 'submitAssignment is not exported by assignmentController' },
              { method: 'GET', path: '/api/assignments/:id', status: 'Declared; handler name missing', note: 'getAssignmentById is not exported' },
              { method: 'GET', path: 'Student scores and results', status: 'No endpoint', note: 'No route returns a student\'s own marks' },
            ]}
            features={['Upload files and submit before the due date', 'See your submitted work, marks and feedback']}
          />
      </div>
    </>
  );
}
