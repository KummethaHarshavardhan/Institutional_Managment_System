import { useMemo, useState } from 'react';
import FormActions from '../../components/forms/FormActions';
import { Pencil, Plus, Trash2, Upload } from 'lucide-react';
import useFetch from '../../hooks/useFetch';
import useToast from '../../hooks/useToast';
import { assignmentService } from '../../services/assignmentService';
import PageHeader from '../../components/common/PageHeader';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import SearchBar from '../../components/common/SearchBar';
import Alert from '../../components/common/Alert';
import InputField from '../../components/forms/InputField';
import TextArea from '../../components/forms/TextArea';
import FormField from '../../components/forms/FormField';
import DataTable from '../../components/tables/DataTable';
import PendingNotice from '../../components/common/PendingNotice';
import { formatDateTime, toLocalInputValue, matchesQuery } from '../../utils/formatters';
import { getErrorMessage } from '../../utils/errorHandler';
import { isObjectId, parseAssignmentQuestions, toIsoOrUndefined, uniqueOptions } from '../../utils/validators';

const questionsToText = (questions = []) => questions.map((q) => `${q.question} | ${q.marks ?? 0}`).join('\n');

function AssignmentForm({ initial, lookups, isEdit, saving, onCancel, onSubmit }) {
  const [form, setForm] = useState({
    title: initial?.title || '',
    description: initial?.description || '',
    courseId: initial?.course?._id || initial?.course || '',
    batchId: initial?.batch?._id || initial?.batch || '',
    weekNumber: initial?.weekNumber ?? '',
    totalMarks: initial?.totalMarks ?? '',
    dueDate: toLocalInputValue(initial?.dueDate),
    questions: questionsToText(initial?.questions),
  });
  const [errors, setErrors] = useState({});

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const submit = (event) => {
    event.preventDefault();
    const next = {};
    if (!form.title.trim()) next.title = 'Title is required.';
    if (!isEdit && !isObjectId(form.courseId)) next.courseId = 'Enter a valid course ID.';
    if (!isEdit && !isObjectId(form.batchId)) next.batchId = 'Enter a valid batch ID.';
    if (!form.dueDate) next.dueDate = 'Choose a due date.';
    setErrors(next);
    if (Object.keys(next).length) return;

    const common = {
      title: form.title.trim(),
      description: form.description.trim(),
      weekNumber: form.weekNumber === '' ? undefined : Number(form.weekNumber),
      totalMarks: form.totalMarks === '' ? undefined : Number(form.totalMarks),
      questions: parseAssignmentQuestions(form.questions),
      dueDate: toIsoOrUndefined(form.dueDate),
    };
    onSubmit(isEdit ? common : { ...common, course: form.courseId.trim(), batch: form.batchId.trim() });
  };

  return (
    <form onSubmit={submit} className="stack" noValidate>
      <InputField label="Title" id="as-title" error={errors.title} required value={form.title} onChange={set('title')} />
      <TextArea label="Description" id="as-desc" rows={3} value={form.description} onChange={set('description')} />

      {!isEdit && (
        <div className="grid-2">
          <FormField label="Course ID" htmlFor="as-course" error={errors.courseId} hint="Choose a suggestion or paste an ID" required>
            <input id="as-course" list="as-course-list" value={form.courseId} onChange={set('courseId')} placeholder="24-character ID" />
            <datalist id="as-course-list">
              {lookups.courses.map((o) => <option key={o.id} value={o.id} label={o.label} />)}
            </datalist>
          </FormField>
          <FormField label="Batch ID" htmlFor="as-batch" error={errors.batchId} hint="Choose a suggestion or paste an ID" required>
            <input id="as-batch" list="as-batch-list" value={form.batchId} onChange={set('batchId')} placeholder="24-character ID" />
            <datalist id="as-batch-list">
              {lookups.batches.map((o) => <option key={o.id} value={o.id} label={o.label} />)}
            </datalist>
          </FormField>
        </div>
      )}

      <div className="grid-3">
        <InputField label="Week number" id="as-week" type="number" min="1" value={form.weekNumber} onChange={set('weekNumber')} />
        <InputField label="Total marks" id="as-marks" type="number" min="0" value={form.totalMarks} onChange={set('totalMarks')} />
        <InputField label="Due date" id="as-due" error={errors.dueDate} required type="datetime-local" value={form.dueDate} onChange={set('dueDate')} />
      </div>

      <TextArea label="Questions" id="as-questions" hint="One per line in the form: Question text | marks" rows={4} value={form.questions} onChange={set('questions')} placeholder={'Explain closures in JavaScript | 10\nWrite a REST API for login | 20'} />

      <FormActions>
        <Button variant="secondary" onClick={onCancel} disabled={saving}>Cancel</Button>
        <Button type="submit" loading={saving}>{isEdit ? 'Save changes' : 'Create assignment'}</Button>
      </FormActions>
    </form>
  );
}

// mode: 'lecturer' (create, edit, delete), 'student' (view), 'admin' (view all)
export default function AssignmentsView({ mode = 'lecturer' }) {
  const { data, error, loading, reload } = useFetch(() => assignmentService.list());
  const { notify } = useToast();
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(null); // null | 'new' | assignment object
  const [deleting, setDeleting] = useState(null);
  const [saving, setSaving] = useState(false);

  const assignments = data?.assignments || [];
  const filtered = useMemo(
    () => assignments.filter((a) => matchesQuery(query, [a.title, a.course?.courseName, a.batch?.batchName])),
    [assignments, query]
  );

  const lookups = useMemo(() => ({
    courses: uniqueOptions(assignments, (a) => a.course?._id && { id: a.course._id, label: a.course.courseName }),
    batches: uniqueOptions(assignments, (a) => a.batch?._id && { id: a.batch._id, label: a.batch.batchName }),
  }), [assignments]);

  const canManage = mode === 'lecturer';

  const save = async (payload) => {
    setSaving(true);
    try {
      if (editing === 'new') {
        await assignmentService.create(payload);
        notify('Assignment created as a draft');
      } else {
        await assignmentService.update(editing._id, payload);
        notify('Assignment updated');
      }
      setEditing(null);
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
      await assignmentService.remove(deleting._id);
      notify('Assignment deleted');
      setDeleting(null);
      reload();
    } catch (err) {
      notify(getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    { key: 'title', label: 'Assignment', render: (a) => (
      <div><strong>{a.title}</strong>{a.description && <small className="muted block">{a.description}</small>}</div>
    ) },
    { key: 'course', label: 'Course', render: (a) => a.course?.courseName || '—' },
    { key: 'batch', label: 'Batch', render: (a) => a.batch?.batchName || '—' },
    ...(mode !== 'lecturer' ? [{ key: 'lecturer', label: 'Lecturer', render: (a) => a.lecturer?.name || '—' }] : []),
    { key: 'dueDate', label: 'Due', render: (a) => formatDateTime(a.dueDate) },
    { key: 'totalMarks', label: 'Marks', render: (a) => a.totalMarks ?? '—' },
    { key: 'status', label: 'Status', render: (a) => (
      mode === 'lecturer'
        ? <StatusBadge tone={a.isPublished ? 'success' : 'warning'}>{a.isPublished ? 'Published' : 'Draft'}</StatusBadge>
        : <StatusBadge tone="info">Assigned</StatusBadge>
    ) },
  ];

  if (canManage) {
    columns.push({ key: 'actions', label: 'Actions', render: (a) => (
      <div className="row-actions">
        <Button variant="ghost" size="sm" icon={Pencil} onClick={() => setEditing(a)}>Edit</Button>
        <Button variant="ghost" size="sm" icon={Trash2} onClick={() => setDeleting(a)}>Delete</Button>
        <Button variant="ghost" size="sm" icon={Upload} disabled title="Publish route is not mounted in the backend yet">Publish</Button>
      </div>
    ) });
  }

  return (
    <>
      <PageHeader
        title="Assignments"
        subtitle={canManage ? 'Create, edit and manage assignments for your batches.' : 'Assignments for your batches.'}
        actions={canManage && <Button icon={Plus} onClick={() => setEditing('new')}>New assignment</Button>}
      />

      {canManage && (
        <Alert tone="info" className="mb">
          New assignments start as drafts. Publishing them to students needs the publish route, which is not mounted in the backend yet.
        </Alert>
      )}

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
            emptyMessage={canManage ? 'Create your first assignment to get started.' : 'Assignments for your batches will appear here.'}
          />
        </div>
      </Card>

      {mode === 'student' && (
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
      )}

      {canManage && (
        <div className="mt">
          <PendingNotice
            title="Submissions and evaluation pending"
            endpoints={[
              { method: 'GET', path: '/api/assignments/:id/submissions', status: 'Declared; handler name missing', note: 'getSubmissions is not exported by assignmentController' },
              { method: 'PATCH', path: '/api/assignments/submissions/:submissionId/evaluate', status: 'Declared; handler name missing', note: 'evaluateSubmission is not exported by assignmentController' },
            ]}
            features={['View each student\'s submission per assignment', 'Enter marks and feedback for each submission']}
          />
        </div>
      )}

      <Modal open={Boolean(editing)} title={editing === 'new' ? 'New assignment' : 'Edit assignment'} onClose={() => setEditing(null)} width="lg">
        {editing && (
          <AssignmentForm
            initial={editing === 'new' ? null : editing}
            isEdit={editing !== 'new'}
            lookups={lookups}
            saving={saving}
            onCancel={() => setEditing(null)}
            onSubmit={save}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete assignment?"
        message={`"${deleting?.title}" will be deleted. Students will no longer see it.`}
        confirmLabel="Delete"
        loading={saving}
        onConfirm={remove}
        onCancel={() => setDeleting(null)}
      />
    </>
  );
}
