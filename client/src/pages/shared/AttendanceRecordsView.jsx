import { useMemo, useState } from 'react';
import useFetch from '../../hooks/useFetch';
import { attendanceService } from '../../services/attendanceService';
import PageHeader from '../../components/common/PageHeader';
import Card from '../../components/common/Card';
import StatusBadge from '../../components/common/StatusBadge';
import Button from '../../components/common/Button';
import SearchBar from '../../components/common/SearchBar';
import DataTable from '../../components/tables/DataTable';
import InputField from '../../components/forms/InputField';
import { formatDateTime, matchesQuery } from '../../utils/formatters';
import { isObjectId } from '../../utils/validators';

const STATUS_TONE = { present: 'success', late: 'warning', absent: 'danger' };

// Attendance records scoped by the backend:
// admin = all, register_admin = own branches, lecturer = own batches.
export default function AttendanceRecordsView({ title = 'Attendance records', subtitle }) {
  const [date, setDate] = useState('');
  const [batchId, setBatchId] = useState('');
  const [query, setQuery] = useState('');
  const [appliedBatch, setAppliedBatch] = useState('');
  const [batchError, setBatchError] = useState('');

  const params = {};
  if (date) params.date = date;
  if (appliedBatch) params.batch = appliedBatch;

  const { data, error, loading, reload } = useFetch(
    () => attendanceService.listRecords(params),
    [date, appliedBatch]
  );

  const records = data?.attendance || [];
  const filtered = useMemo(
    () => records.filter((r) => matchesQuery(query, [r.student?.name, r.student?.email, r.batch?.batchName])),
    [records, query]
  );

  const applyBatch = (event) => {
    event.preventDefault();
    const value = batchId.trim();
    if (value && !isObjectId(value)) {
      setBatchError('Enter a valid 24-character batch ID.');
      return;
    }
    setBatchError('');
    setAppliedBatch(value);
  };

  const columns = [
    { key: 'student', label: 'Student', render: (r) => (
      <div><strong>{r.student?.name || '—'}</strong><small className="muted block">{r.student?.email}</small></div>
    ) },
    { key: 'batch', label: 'Batch', render: (r) => r.batch?.batchName || '—' },
    { key: 'attendanceDate', label: 'Date', render: (r) => r.attendanceDate || '—' },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge tone={STATUS_TONE[r.status] || 'neutral'}>{r.status}</StatusBadge> },
    { key: 'scannedBy', label: 'Recorded by', render: (r) => r.scannedBy?.name || '—' },
    { key: 'scannedAt', label: 'Recorded at', render: (r) => formatDateTime(r.scannedAt) },
  ];

  return (
    <>
      <PageHeader title={title} subtitle={subtitle} actions={<Button variant="secondary" onClick={reload}>Refresh</Button>} />

      <Card padded={false}>
        <div className="toolbar wrap">
          <SearchBar value={query} onChange={setQuery} placeholder="Search by student, email or batch" />
          <InputField label="Date" id="att-date" className="inline-field" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          <form className="inline-form" onSubmit={applyBatch}>
            <InputField label="Batch ID" id="att-batch" error={batchError} className="inline-field" value={batchId} onChange={(e) => setBatchId(e.target.value)} placeholder="Optional" />
            <Button type="submit" variant="secondary">Apply</Button>
          </form>
          {(date || appliedBatch) && (
            <Button variant="ghost" onClick={() => { setDate(''); setBatchId(''); setAppliedBatch(''); }}>Clear filters</Button>
          )}
          <span className="muted small">{filtered.length} of {records.length}</span>
        </div>
        <div className="table-pad">
          <DataTable columns={columns} rows={filtered} loading={loading} error={error}
            emptyTitle="No attendance records" emptyMessage="Records appear here after QR scans or manual marking." />
        </div>
      </Card>
    </>
  );
}
