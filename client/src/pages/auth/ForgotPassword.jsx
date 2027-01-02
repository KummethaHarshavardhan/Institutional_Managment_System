import { Link } from 'react-router-dom';
import Alert from '../../components/common/Alert';

// The backend has no password reset API, so this page does not pretend to send emails.
export default function ForgotPassword() {
  return (
    <div className="auth-card">
      <h1>Forgot password</h1>
      <Alert tone="warning" title="Online reset is not available yet" className="mb">
        Please ask your institute administrator for help with your password.
      </Alert>
      <Link to="/login" className="auth-link">Back to sign in</Link>
    </div>
  );
}
