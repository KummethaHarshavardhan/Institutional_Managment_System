import { useMemo, useState } from 'react';
import FormActions from '../../components/forms/FormActions';
import { ExternalLink, Plus, Trash2, Upload, Video } from 'lucide-react';
import useFetch from '../../hooks/useFetch';
import useToast from '../../hooks/useToast';
import { recordingService } from '../../services/recordingService';
import PageHeader from '../../components/common/PageHeader';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import SearchBar from '../../components/common/SearchBar';
import Alert from '../../components/common/Alert';
import StatusBadge from '../../components/common/StatusBadge';
import InputField from '../../components/forms/InputField';
import TextArea from '../../components/forms/TextArea';
import FormField from '../../components/forms/FormField';
import DataTable from '../../components/tables/DataTable';
import { formatDate, matchesQuery } from '../../utils/formatters';
import { getErrorMessage } from '../../utils/errorHandler';
import { isObjectId, uniqueOptions } from '../../utils/validators';

function RecordingForm({ lookups, saving, onCancel, onSubmit }) {
  const [form, setForm] = useState({ title: '', description: '', courseId: '', batchId: '', videoUrl: '', duration: '' });
  const [errors, setErrors] = useState({});
  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const submit = (event) => {
    event.preventDefault();
    const next = {};
    if (!form.title.trim()) next.title = 'Title is required.';
    if (!isObjectId(form.courseId)) next.courseId = 'Enter a valid course ID.';
    if (!isObjectId(form.batchId)) next.batchId = 'Enter a valid batch ID.';
    if (!/^https?:\/\//i.test(form.videoUrl.trim())) next.videoUrl = 'Enter a link starting with http:// or https://';
    setErrors(next);
    if (Object.keys(next).length) return;
    onSubmit({
      title: form.title.trim(),
      description: form.description.trim(),
      course: form.courseId.trim(),
      batch: form.batchId.trim(),
      videoUrl: form.videoUrl.trim(),
      duration: form.duration === '' ? undefined : Number(form.duration),
    });
  };

  return (
    <form onSubmit={submit} className="stack" noValidate>
      <InputField label="Title" id="rec-title" error={errors.title} required value={form.title} onChange={set('title')} />
      <TextArea label="Description" id="rec-desc" rows={3} value={form.description} onChange={set('description')} />
      <div className="grid-2">
        <FormField label="Course ID" htmlFor="rec-course" error={errors.courseId} required>
          <input id="rec-course" list="rec-course-list" value={form.courseId} onChange={set('courseId')} placeholder="24-character ID" />
          <datalist id="rec-course-list">{lookups.courses.map((o) => <option key={o.id} value={o.id} label={o.label} />)}</datalist>
        </FormField>
        <FormField label="Batch ID" htmlFor="rec-batch" error={errors.batchId} required>
          <input id="rec-batch" list="rec-batch-list" value={form.batchId} onChange={set('batchId')} placeholder="24-character ID" />
          <datalist id="rec-batch-list">{lookups.batches.map((o) => <option key={o.id} value={o.id} label={o.label} />)}</datalist>
        </FormField>
      </div>
      <InputField label="Video link" id="rec-url" error={errors.videoUrl} hint="Paste the hosted video URL. File upload is not handled by the backend yet." required type="url" value={form.videoUrl} onChange={set('videoUrl')} placeholder="https://…" />
      <InputField label="Duration (minutes)" id="rec-duration" type="number" min="0" value={form.duration} onChange={set('duration')} />
      <FormActions>
        <Button variant="secondary" onClick={onCancel} disabled={saving}>Cancel</Button>
        <Button type="submit" loading={saving}>Save recording</Button>
      </FormActions>
    </form>
  );
}

// mode: 'lecturer' (upload and delete), 'student' or 'admin' (view)
export default function RecordingsView({ mode = 'lecturer' }) {
  const { data, error, loading, reload } = useFetch(() => recordingService.list());
  const { notify } = useToast();
  const [query, setQuery] = useState('');
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [saving, setSaving] = useState(false);

  const recordings = data?.recordings || [];
  const filtered = useMemo(
    () => recordings.filter((r) => matchesQuery(query, [r.title, r.course?.courseName, r.batch?.batchName])),
    [recordings, query]
  );
  const lookups = useMemo(() => ({
    courses: uniqueOptions(recordings, (r) => r.course?._id && { id: r.course._id, label: r.course.courseName }),
    batches: uniqueOptions(recordings, (r) => r.batch?._id && { id: r.batch._id, label: r.batch.batchName }),
  }), [recordings]);

  const create = async (payload) => {
    setSaving(true);
    try {
      await recordingService.create(payload);
      notify('Recording saved');
      setCreating(false);
      reload();
    } catch (err) {
      notify(getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    setSaving(true);
    try {
      await recordingService.remove(deleting._id);
      notify('Recording deleted');
      setDeleting(null);
      reload();
    } catch (err) {
      notify(getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    { key: 'title', label: 'Recording', render: (r) => (
      <div className="cell-icon"><Video size={16} /><div><strong>{r.title}</strong>{r.description && <small className="muted block">{r.description}</small>}</div></div>
    ) },
    { key: 'course', label: 'Course', render: (r) => r.course?.courseName || '—' },
    { key: 'batch', label: 'Batch', render: (r) => r.batch?.batchName || '—' },
    ...(mode !== 'lecturer' ? [{ key: 'lecturer', label: 'Lecturer', render: (r) => r.lecturer?.name || '—' }] : []),
    { key: 'uploadedAt', label: 'Uploaded', render: (r) => formatDate(r.uploadedAt || r.createdAt) },
    { key: 'duration', label: 'Length', render: (r) => (r.duration ? `${r.duration} min` : '—') },
    { key: 'link', label: 'Watch', render: (r) => (
      r.videoUrl
        ? <a className="link-btn" href={r.videoUrl} target="_blank" rel="noreferrer"><ExternalLink size={14} /> Open</a>
        : '—'
    ) },
  ];

  if (mode === 'lecturer') {
    columns.push({ key: 'status', label: 'Status', render: (r) => (
      <StatusBadge tone={r.isPublished ? 'success' : 'warning'}>{r.isPublished ? 'Published' : 'Draft'}</StatusBadge>
    ) });
    columns.push({ key: 'actions', label: 'Actions', render: (r) => (
      <div className="row-actions">
        <Button variant="ghost" size="sm" icon={Trash2} onClick={() => setDeleting(r)}>Delete</Button>
        <Button variant="ghost" size="sm" icon={Upload} disabled title="Publish route is not mounted in the backend yet">Publish</Button>
      </div>
    ) });
  }

  return (
    <>
      <PageHeader
        title="Class recordings"
        subtitle={mode === 'lecturer' ? 'Upload and manage recordings for your batches.' : 'Recordings for your batches.'}
        actions={mode === 'lecturer' && <Button icon={Plus} onClick={() => setCreating(true)}>Add recording</Button>}
      />

      <Card padded={false}>
        <div className="toolbar">
          <SearchBar value={query} onChange={setQuery} placeholder="Search by title, course or batch" />
          <span className="muted small">{filtered.length} of {recordings.length}</span>
        </div>
        <div className="table-pad">
          <DataTable columns={columns} rows={filtered} loading={loading} error={error} emptyTitle="No recordings yet" emptyMessage={mode === 'lecturer' ? 'Add a recording link to share it with your batch.' : 'Recordings will appear here when lecturers publish them.'} />
        </div>
      </Card>

      {mode === 'lecturer' && (
        <Alert tone="info" className="mt">
          Recordings are saved as drafts until the publish route is available. Students only see published recordings.
        </Alert>
      )}

      <Modal open={creating} title="Add recording" onClose={() => setCreating(false)} width="lg">
        {creating && <RecordingForm lookups={lookups} saving={saving} onCancel={() => setCreating(false)} onSubmit={create} />}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete recording?"
        message={`"${deleting?.title}" will be removed from the batch.`}
        confirmLabel="Delete"
        loading={saving}
        onConfirm={remove}
        onCancel={() => setDeleting(null)}
      />
    </>
  );
}
