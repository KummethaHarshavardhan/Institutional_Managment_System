import { useMemo, useState } from 'react';
import FormActions from '../../components/forms/FormActions';
import { CalendarClock, ExternalLink, Pencil, Plus } from 'lucide-react';
import useFetch from '../../hooks/useFetch';
import useAuth from '../../hooks/useAuth';
import useToast from '../../hooks/useToast';
import { mockInterviewService } from '../../services/mockInterviewService';
import PageHeader from '../../components/common/PageHeader';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import SearchBar from '../../components/common/SearchBar';
import PendingNotice from '../../components/common/PendingNotice';
import InputField from '../../components/forms/InputField';
import SelectField from '../../components/forms/SelectField';
import TextArea from '../../components/forms/TextArea';
import DataTable from '../../components/tables/DataTable';
import { formatDateTime, toLocalInputValue, matchesQuery } from '../../utils/formatters';
import { getErrorMessage } from '../../utils/errorHandler';
import { isObjectId, splitList, toIsoOrUndefined } from '../../utils/validators';

const STATUS_TONE = { scheduled: 'info', completed: 'success', cancelled: 'danger', absent: 'danger', rescheduled: 'warning' };

function InterviewForm({ initial, isEdit, saving, onCancel, onSubmit }) {
  const [form, setForm] = useState({
    title: initial?.title || '',
    topic: initial?.topic || '',
    batchId: initial?.batch?._id || initial?.batch || '',
    students: (initial?.selectedStudents || []).map((s) => s.student?._id || s.student).join(', '),
    scheduledAt: toLocalInputValue(initial?.scheduledAt),
    duration: initial?.duration ?? 30,
    meetLink: initial?.meetLink || '',
    status: initial?.status || 'scheduled',
  });
  const [errors, setErrors] = useState({});
  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const submit = (event) => {
    event.preventDefault();
    const next = {};
    if (!form.title.trim()) next.title = 'Title is required.';
    if (!form.scheduledAt) next.scheduledAt = 'Choose a date and time.';
    if (form.meetLink && !/^https?:\/\//i.test(form.meetLink.trim())) next.meetLink = 'Use a full link starting with https://';
    if (!isEdit) {
      if (!isObjectId(form.batchId)) next.batchId = 'Enter a valid batch ID.';
      const ids = splitList(form.students);
      if (ids.length === 0) next.students = 'Add at least one student ID.';
      else if (ids.some((id) => !isObjectId(id))) next.students = 'Every student ID must be a 24-character ID.';
    }
    setErrors(next);
    if (Object.keys(next).length) return;

    const base = {
      title: form.title.trim(),
      topic: form.topic.trim(),
      scheduledAt: toIsoOrUndefined(form.scheduledAt),
      duration: Number(form.duration) || 30,
      meetLink: form.meetLink.trim() || undefined,
    };
    onSubmit(isEdit
      ? { ...base, status: form.status }
      : { ...base, batch: form.batchId.trim(), selectedStudents: splitList(form.students) });
  };

  return (
    <form onSubmit={submit} className="stack" noValidate>
      <InputField label="Title" id="mi-title" error={errors.title} required value={form.title} onChange={set('title')} />
      <InputField label="Topic" id="mi-topic" value={form.topic} onChange={set('topic')} placeholder="e.g. React hooks and state" />
      {!isEdit && (
        <>
          <InputField label="Batch ID" id="mi-batch" error={errors.batchId} required value={form.batchId} onChange={set('batchId')} placeholder="24-character ID" />
          <TextArea label="Student IDs" id="mi-students" error={errors.students} hint="Comma-separated. Students must be active in this batch." required rows={2} value={form.students} onChange={set('students')} />
        </>
      )}
      <div className="grid-3">
        <InputField label="Date and time" id="mi-when" error={errors.scheduledAt} required type="datetime-local" value={form.scheduledAt} onChange={set('scheduledAt')} />
        <InputField label="Duration (min)" id="mi-duration" type="number" min="5" value={form.duration} onChange={set('duration')} />
        {isEdit && (
          <SelectField label="Status" id="mi-status" value={form.status} onChange={set('status')}>
              <option value="scheduled">Scheduled</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>

          </SelectField>
        )}
      </div>
      <InputField label="Google Meet link" id="mi-meet" error={errors.meetLink} type="url" value={form.meetLink} onChange={set('meetLink')} placeholder="https://meet.google.com/…" />
      <FormActions>
        <Button variant="secondary" onClick={onCancel} disabled={saving}>Cancel</Button>
        <Button type="submit" loading={saving}>{isEdit ? 'Save changes' : 'Schedule interview'}</Button>
      </FormActions>
    </form>
  );
}

// mode: 'lecturer' (schedule and edit), 'student' (own schedule), 'admin' (view)
export default function MockInterviewsView({ mode = 'lecturer' }) {
  const { user } = useAuth();
  const { data, error, loading, reload } = useFetch(() => mockInterviewService.list());
  const { notify } = useToast();
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const interviews = data?.interviews || [];
  const filtered = useMemo(
    () => interviews.filter((i) => matchesQuery(query, [i.title, i.topic, i.batch?.batchName])),
    [interviews, query]
  );

  const save = async (payload) => {
    setSaving(true);
    try {
      if (editing === 'new') {
        await mockInterviewService.create(payload);
        notify('Mock interview scheduled');
      } else {
        await mockInterviewService.update(editing._id, payload);
        notify('Mock interview updated');
      }
      setEditing(null);
      reload();
    } catch (err) {
      notify(getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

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

  if (mode === 'student') {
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
  } else {
    columns.push(
      { key: 'students', label: 'Students', render: (i) => i.selectedStudents?.length ?? 0 },
      { key: 'status', label: 'Status', render: (i) => <StatusBadge tone={STATUS_TONE[i.status] || 'neutral'}>{i.status}</StatusBadge> },
    );
  }

  if (mode === 'lecturer') {
    columns.push({ key: 'actions', label: 'Actions', render: (i) => (
      <div className="row-actions">
        <Button variant="ghost" size="sm" icon={Pencil} onClick={() => setEditing(i)}>Edit</Button>
        <Button variant="ghost" size="sm" disabled title="Result entry route is not mounted in the backend yet">Results</Button>
      </div>
    ) });
  }

  return (
    <>
      <PageHeader
        title="Mock interviews"
        subtitle={mode === 'student' ? 'Your scheduled mock interviews and Meet links.' : 'Schedule and manage mock interviews.'}
        actions={mode === 'lecturer' && <Button icon={Plus} onClick={() => setEditing('new')}>Schedule interview</Button>}
      />

      <Card padded={false}>
        <div className="toolbar">
          <SearchBar value={query} onChange={setQuery} placeholder="Search by title, topic or batch" />
          <span className="muted small">{filtered.length} of {interviews.length}</span>
        </div>
        <div className="table-pad">
          <DataTable columns={columns} rows={filtered} loading={loading} error={error} emptyTitle="No interviews scheduled" emptyMessage="Scheduled mock interviews will appear here." />
        </div>
      </Card>

      {mode === 'lecturer' && (
        <div className="mt">
          <PendingNotice
            title="Interview results pending"
            endpoints={[{ method: 'PATCH', path: '/api/mock-interviews/:id/result (suggested path)', status: 'No route mounted', note: 'updateInterviewResult exists in the controller but is not routed' }]}
            features={['Record marks, feedback and status for each student']}
          />
        </div>
      )}

      <Modal open={Boolean(editing)} title={editing === 'new' ? 'Schedule mock interview' : 'Edit mock interview'} onClose={() => setEditing(null)} width="lg">
        {editing && (
          <InterviewForm initial={editing === 'new' ? null : editing} isEdit={editing !== 'new'} saving={saving}
            onCancel={() => setEditing(null)} onSubmit={save} />
        )}
      </Modal>
    </>
  );
}
