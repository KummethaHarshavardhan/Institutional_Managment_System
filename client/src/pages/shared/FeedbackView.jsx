import { useState } from 'react';
import FormActions from '../../components/forms/FormActions';
import { Plus, Send, MessageSquare } from 'lucide-react';
import useFetch from '../../hooks/useFetch';
import useToast from '../../hooks/useToast';
import { feedbackService } from '../../services/feedbackService';
import PageHeader from '../../components/common/PageHeader';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';
import Alert from '../../components/common/Alert';
import EmptyState from '../../components/common/EmptyState';
import Loader from '../../components/common/Loader';
import PendingNotice from '../../components/common/PendingNotice';
import InputField from '../../components/forms/InputField';
import TextArea from '../../components/forms/TextArea';
import FormField from '../../components/forms/FormField';
import { formatDate } from '../../utils/formatters';
import { getErrorMessage } from '../../utils/errorHandler';
import { isObjectId, parseFeedbackQuestions, splitList, toIsoOrUndefined } from '../../utils/validators';

// ----- Student: answer open feedback forms -----
function FeedbackAnswerForm({ form, saving, onCancel, onSubmit }) {
  const [answers, setAnswers] = useState({});
  const { notify } = useToast();

  const setAnswer = (id, value) => setAnswers((prev) => ({ ...prev, [id]: value }));

  const submit = (event) => {
    event.preventDefault();
    const missing = form.questions.filter((q) => answers[q._id] === undefined || answers[q._id] === '');
    if (missing.length) {
      notify(`Please answer all questions (${missing.length} left).`, 'error');
      return;
    }
    onSubmit(form.questions.map((q) => ({ questionId: q._id, answer: answers[q._id] })));
  };

  return (
    <form onSubmit={submit} className="stack" noValidate>
      {form.description && <p className="muted">{form.description}</p>}
      {form.questions.map((q, index) => (
        <FormField key={q._id} label={`${index + 1}. ${q.question}`} htmlFor={`q-${q._id}`}>
          {q.questionType === 'rating' && (
            <div className="rating-row" role="radiogroup" aria-label={q.question}>
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} type="button" className={`rating-btn ${answers[q._id] === n ? 'active' : ''}`}
                  onClick={() => setAnswer(q._id, n)} aria-pressed={answers[q._id] === n}>{n}</button>
              ))}
            </div>
          )}
          {q.questionType === 'multiple_choice' && (
            <div className="choice-list">
              {q.options.map((opt) => (
                <label key={opt} className="choice">
                  <input type="radio" name={`q-${q._id}`} checked={answers[q._id] === opt} onChange={() => setAnswer(q._id, opt)} />
                  <span>{opt}</span>
                </label>
              ))}
            </div>
          )}
          {(!q.questionType || q.questionType === 'text') && (
            <textarea id={`q-${q._id}`} rows={3} value={answers[q._id] || ''} onChange={(e) => setAnswer(q._id, e.target.value)} />
          )}
        </FormField>
      ))}
      <FormActions>
        <Button variant="secondary" onClick={onCancel} disabled={saving}>Cancel</Button>
        <Button type="submit" icon={Send} loading={saving}>Submit feedback</Button>
      </FormActions>
    </form>
  );
}

function StudentFeedback() {
  const { data, error, loading, reload } = useFetch(() => feedbackService.listForStudent());
  const { notify } = useToast();
  const [active, setActive] = useState(null);
  const [saving, setSaving] = useState(false);

  const submit = async (answers) => {
    setSaving(true);
    try {
      await feedbackService.submit(active._id, answers);
      notify('Thank you. Your feedback was submitted.');
      setActive(null);
      reload();
    } catch (err) {
      notify(getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader title="Feedback forms" subtitle="Share your feedback on your batch and courses." />
      {loading && <Loader label="Loading forms…" />}
      {error && <Alert tone="error">{error}</Alert>}
      {data && data.forms.length === 0 && (
        <EmptyState icon={MessageSquare} title="No open feedback forms" message="When your institution opens a feedback form for your batch, it appears here." />
      )}
      {data && data.forms.length > 0 && (
        <div className="card-grid">
          {data.forms.map((form) => (
            <Card key={form._id}>
              <div className="feedback-card">
                <div>
                  <h3>{form.title}</h3>
                  <p className="muted small">{form.description || 'No description'}</p>
                </div>
                <div className="feedback-meta">
                  <StatusBadge tone="info">{form.questions?.length ?? 0} questions</StatusBadge>
                  {form.isAnonymous && <StatusBadge tone="neutral">Anonymous</StatusBadge>}
                  {form.endDate && <StatusBadge tone="warning">Closes {formatDate(form.endDate)}</StatusBadge>}
                </div>
                <Button onClick={() => setActive(form)}>Answer form</Button>
              </div>
            </Card>
          ))}
        </div>
      )}
      <Modal open={Boolean(active)} title={active?.title} onClose={() => setActive(null)} width="lg">
        {active && <FeedbackAnswerForm form={active} saving={saving} onCancel={() => setActive(null)} onSubmit={submit} />}
      </Modal>
    </>
  );
}

// ----- Register Admin / Admin: create feedback forms -----
function FeedbackCreateForm({ saving, onCancel, onSubmit }) {
  const [form, setForm] = useState({
    title: '', description: '', batches: '', isAnonymous: false, startDate: '', endDate: '',
    questions: 'How would you rate the course content? | rating\nAny suggestions? | text\nHow was the pace? | multiple_choice | Too slow, Just right, Too fast',
  });
  const [errors, setErrors] = useState({});
  const set = (field) => (e) => setForm({ ...form, [field]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const submit = (event) => {
    event.preventDefault();
    const next = {};
    const batchIds = splitList(form.batches);
    if (!form.title.trim()) next.title = 'Title is required.';
    if (batchIds.length === 0 || batchIds.some((id) => !isObjectId(id))) next.batches = 'Enter one or more 24-character batch IDs.';
    const questions = parseFeedbackQuestions(form.questions);
    if (questions.length === 0 || questions.some((q) => !q.question)) next.questions = 'Add at least one question.';
    if (form.questions && questions.some((q) => q.questionType === 'multiple_choice' && q.options.length < 2)) {
      next.questions = 'Multiple choice questions need at least two options.';
    }
    setErrors(next);
    if (Object.keys(next).length) return;

    onSubmit({
      title: form.title.trim(),
      description: form.description.trim(),
      targetBatches: batchIds,
      questions,
      isAnonymous: form.isAnonymous,
      startDate: toIsoOrUndefined(form.startDate),
      endDate: toIsoOrUndefined(form.endDate),
    });
  };

  return (
    <form onSubmit={submit} className="stack" noValidate>
      <InputField label="Title" id="fb-title" error={errors.title} required value={form.title} onChange={set('title')} />
      <TextArea label="Description" id="fb-desc" rows={2} value={form.description} onChange={set('description')} />
      <TextArea label="Target batch IDs" id="fb-batches" error={errors.batches} hint="Comma-separated. Must belong to your branch." required rows={2} value={form.batches} onChange={set('batches')} />
      <div className="grid-2">
        <InputField label="Opens on" id="fb-start" type="datetime-local" value={form.startDate} onChange={set('startDate')} />
        <InputField label="Closes on" id="fb-end" type="datetime-local" value={form.endDate} onChange={set('endDate')} />
      </div>
      <TextArea label="Questions" id="fb-questions" error={errors.questions} hint="One per line: Question | text, rating, or multiple_choice | option 1, option 2" rows={5} value={form.questions} onChange={set('questions')} />
      <label className="check-row">
        <input type="checkbox" checked={form.isAnonymous} onChange={set('isAnonymous')} />
        <span>Collect responses anonymously</span>
      </label>
      <FormActions>
        <Button variant="secondary" onClick={onCancel} disabled={saving}>Cancel</Button>
        <Button type="submit" icon={Plus} loading={saving}>Create form</Button>
      </FormActions>
    </form>
  );
}

function ManageFeedback({ title }) {
  const { notify } = useToast();
  const [creating, setCreating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [created, setCreated] = useState([]);

  const create = async (payload) => {
    setSaving(true);
    try {
      const { form } = await feedbackService.create(payload);
      setCreated((prev) => [form, ...prev]);
      notify('Feedback form created as a draft');
      setCreating(false);
    } catch (err) {
      notify(getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader title={title} subtitle="Create feedback forms for your batches and review responses."
        actions={<Button icon={Plus} onClick={() => setCreating(true)}>New feedback form</Button>} />

      {created.length > 0 && (
        <Card title="Created in this session">
          <ul className="status-list">
            {created.map((f) => (
              <li key={f._id}><MessageSquare size={16} /><span>{f.title}</span><StatusBadge tone="warning">Draft</StatusBadge></li>
            ))}
          </ul>
          <p className="muted small">These forms come from the create response. The full list is not available until the backend list route is mounted for this role.</p>
        </Card>
      )}

      <div className="mt">
        <PendingNotice
          title="Form list, publish and responses pending"
          endpoints={[
            { method: 'GET', path: '/api/feedback', status: 'Not allowed for this role', note: 'Controller returns forms only for students' },
            { method: 'PATCH', path: '/api/feedback/:id/publish (suggested path)', status: 'No route mounted', note: 'publishFeedbackForm exists but is not routed' },
            { method: 'GET', path: '/api/feedback/:id/responses', status: 'Parameter mismatch', note: 'Route is :id but the controller reads req.params.formId' },
          ]}
          features={['List of your forms with status', 'Publish a draft so students can see it', 'Response summary per question']}
        />
      </div>

      <Modal open={creating} title="New feedback form" onClose={() => setCreating(false)} width="lg">
        {creating && <FeedbackCreateForm saving={saving} onCancel={() => setCreating(false)} onSubmit={create} />}
      </Modal>
    </>
  );
}

// mode: 'student' | 'manage'
export default function FeedbackView({ mode = 'student', title = 'Feedback' }) {
  return mode === 'student' ? <StudentFeedback /> : <ManageFeedback title={title} />;
}
