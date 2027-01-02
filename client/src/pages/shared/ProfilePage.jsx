import { Link } from 'react-router-dom';
import { KeyRound } from 'lucide-react';
import { authService } from '../../services/authService';
import useFetch from '../../hooks/useFetch';
import PageHeader from '../../components/common/PageHeader';
import Card from '../../components/common/Card';
import StatusBadge from '../../components/common/StatusBadge';
import Loader from '../../components/common/Loader';
import Alert from '../../components/common/Alert';
import PendingNotice from '../../components/common/PendingNotice';
import { ROLE_LABELS } from '../../config/constants';
import { formatDate, formatDateTime, initials } from '../../utils/formatters';
import { STUDENT_PLANNED_ENDPOINTS } from '../../services/studentService';

function Field({ label, value }) {
  return (
    <div className="field-row">
      <span>{label}</span>
      <strong>{value ?? '—'}</strong>
    </div>
  );
}

export default function ProfilePage() {
  const { data, error, loading } = useFetch(() => authService.getMe());
  const user = data?.user;

  return (
    <>
      <PageHeader title="My profile" subtitle="Your account details, as stored by the institution."
        actions={<Link to="/change-password" className="btn btn-secondary btn-md"><KeyRound size={16} /><span>Change password</span></Link>} />

      {loading && <Loader label="Loading profile…" />}
      {error && <Alert tone="error">{error}</Alert>}

      {user && (
        <div className="grid-2">
          <Card>
            <div className="profile-hero">
              <span className="avatar xl">{initials(user.name)}</span>
              <div>
                <h2>{user.name}</h2>
                <p className="muted">{user.email}</p>
                <StatusBadge tone="info">{ROLE_LABELS[user.role]}</StatusBadge>{' '}
                <StatusBadge tone={user.status === 'active' ? 'success' : 'danger'}>{user.status}</StatusBadge>
              </div>
            </div>
            <div className="field-list">
              <Field label="Phone" value={user.phone} />
              <Field label="Branches assigned" value={user.branchIds?.length ?? 0} />
              <Field label="Account created" value={formatDate(user.createdAt)} />
              <Field label="Last sign-in" value={formatDateTime(user.lastLoginAt)} />
              <Field label="Password status" value={user.mustChangePassword ? 'Temporary: change required' : 'Set by you'} />
            </div>
          </Card>

          <Card title="Editing your profile">
            {user.role === 'student' ? (
              <PendingNotice
                title="Profile editing pending"
                endpoints={STUDENT_PLANNED_ENDPOINTS.profileUpdate}
                features={['Edit phone number and personal details']}
              />
            ) : (
              <PendingNotice
                title="Profile editing pending"
                endpoints={[{ method: 'PUT', path: '/api/users/me (suggested)', status: 'No route mounted', note: 'Only password change exists today' }]}
                features={['Edit name and phone number']}
              />
            )}
          </Card>
        </div>
      )}
    </>
  );
}
