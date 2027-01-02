import { useState } from 'react';
import FormActions from '../../components/forms/FormActions';
import { KeyRound } from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import useToast from '../../hooks/useToast';
import { authService } from '../../services/authService';
import PageHeader from '../../components/common/PageHeader';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Alert from '../../components/common/Alert';
import InputField from '../../components/forms/InputField';
import { getErrorMessage } from '../../utils/errorHandler';
import { useNavigate } from 'react-router-dom';
import { ROLE_HOME } from '../../config/constants';

export default function ChangePassword() {
  const { user, updateUser } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ oldPassword: '', newPassword: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const next = {};
    if (!form.oldPassword) next.oldPassword = 'Enter your current password.';
    if (form.newPassword.length < 8) next.newPassword = 'Use at least 8 characters.';
    if (form.newPassword && form.newPassword === form.oldPassword) next.newPassword = 'Choose a password different from the current one.';
    if (form.confirm !== form.newPassword) next.confirm = 'Passwords do not match.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      await authService.changePassword(form.oldPassword, form.newPassword);
      updateUser({ mustChangePassword: false });
      notify('Password changed successfully');
      navigate(ROLE_HOME[user.role] || '/', { replace: true });
    } catch (err) {
      notify(getErrorMessage(err), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const change = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  return (
    <>
      <PageHeader title="Change password" subtitle="Keep your account secure. Use at least 8 characters." />
      {user.mustChangePassword && (
        <Alert tone="warning" title="Password change required" className="mb">
          Your account was created with a temporary password. Set a new password to continue.
        </Alert>
      )}
      <Card className="narrow">
        <form onSubmit={handleSubmit} className="stack" noValidate>
          <InputField label="Current password" id="oldPassword" error={errors.oldPassword} required type="password" autoComplete="current-password" value={form.oldPassword} onChange={change('oldPassword')} />
          <InputField label="New password" id="newPassword" error={errors.newPassword} hint="Minimum 8 characters" required type="password" autoComplete="new-password" value={form.newPassword} onChange={change('newPassword')} />
          <InputField label="Confirm new password" id="confirm" error={errors.confirm} required type="password" autoComplete="new-password" value={form.confirm} onChange={change('confirm')} />
          <FormActions>
            <Button type="submit" icon={KeyRound} loading={submitting}>Update password</Button>
          </FormActions>
        </form>
      </Card>
    </>
  );
}
