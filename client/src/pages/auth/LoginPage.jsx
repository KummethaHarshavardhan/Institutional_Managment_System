import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import useToast from '../../hooks/useToast';
import Button from '../../components/common/Button';
import Alert from '../../components/common/Alert';
import FormField from '../../components/forms/FormField';
import { ROLE_HOME } from '../../config/constants';
import { GOOGLE_CLIENT_ID } from '../../config/env';
import { getErrorMessage } from '../../utils/errorHandler';

const GSI_SRC = 'https://accounts.google.com/gsi/client';

export default function LoginPage() {
  const { user, login, loginWithGoogle, sessionMessage, setSessionMessage } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const showError = (message) => notify(message, 'error');

  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const googleBtnRef = useRef(null);
  const [googleReady, setGoogleReady] = useState(false);

  // Users always land on their own role's dashboard after signing in.
  const destinationFor = (loggedIn) => {
    if (loggedIn.mustChangePassword) return '/change-password';
    return ROLE_HOME[loggedIn.role] || '/';
  };

  // Load Google Identity Services and render the official button.
  // The returned ID token is sent to POST /api/auth/google.
  const googleHandler = useRef(null);
  googleHandler.current = async (response) => {
    setSubmitting(true);
    try {
      const loggedIn = await loginWithGoogle(response.credential);
      notify(`Welcome back, ${loggedIn.name}`);
      navigate(destinationFor(loggedIn), { replace: true });
    } catch (err) {
      showError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return undefined;

    const initialise = () => {
      if (!window.google?.accounts?.id || !googleBtnRef.current) return;
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: (response) => googleHandler.current(response),
      });
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: 'outline', size: 'large', text: 'continue_with',
        width: Math.min(400, googleBtnRef.current.parentElement.offsetWidth),
      });
      setGoogleReady(true);
    };

    if (window.google?.accounts?.id) {
      initialise();
      return undefined;
    }
    let script = document.querySelector(`script[src="${GSI_SRC}"]`);
    if (!script) {
      script = document.createElement('script');
      script.src = GSI_SRC;
      script.async = true;
      document.body.appendChild(script);
    }
    script.addEventListener('load', initialise);
    const handleScriptError = () => showError('Google sign-in could not be loaded. Please try again.');
    script.addEventListener('error', handleScriptError);
    return () => {
      script.removeEventListener('load', initialise);
      script.removeEventListener('error', handleScriptError);
    };
  }, []);

  if (user && !submitting) {
    return <Navigate to={destinationFor(user)} replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSessionMessage('');
    if (!form.email || !form.password) {
      showError('Enter your email and password.');
      return;
    }
    setSubmitting(true);
    try {
      const loggedIn = await login(form.email.trim(), form.password);
      notify(`Welcome back, ${loggedIn.name}`);
      navigate(destinationFor(loggedIn), { replace: true });
    } catch (err) {
      showError(getErrorMessage(err, 'Sign-in failed. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  // Only reachable while Google's official button is not on screen.
  const handleGoogleUnavailable = () => {
    showError(GOOGLE_CLIENT_ID
      ? 'Google sign-in is still loading. Please try again.'
      : 'Google sign-in is not configured. Set VITE_GOOGLE_CLIENT_ID to enable it.');
  };

  return (
    <div className="auth-page">
      <div className="auth-split">
        <div className="auth-illustration">
          <img src="/login-panel.jpeg" alt="GROW Tech student learning and career portal illustration" />
        </div>
        <div className="auth-form-panel">
          <div className="auth-card">
            <h1>Sign in</h1>
            <p className="auth-sub">Use the email your institution registered, or continue with Google.</p>

            {sessionMessage && <Alert tone="warning" className="mb">{sessionMessage}</Alert>}

            <form onSubmit={handleSubmit} className="stack" noValidate>
              <FormField label="Email" htmlFor="email" required>
                <input id="email" type="email" autoComplete="username" value={form.email}
                  onChange={(e) => setForm((currentForm) => ({ ...currentForm, email: e.target.value }))} placeholder="you@institution.edu" />
              </FormField>

              <FormField label="Password" htmlFor="password" required>
                <div className="input-with-action">
                  <input id="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password"
                    value={form.password} onChange={(e) => setForm((currentForm) => ({ ...currentForm, password: e.target.value }))} placeholder="Enter your password" />
                  <button type="button" className="icon-btn" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </FormField>

              <Link to="/forgot-password" className="auth-link">Forgot password?</Link>

              <Button type="submit" icon={LogIn} loading={submitting} size="lg" className="full">Sign in</Button>
            </form>

            <div className="divider"><span>or</span></div>
            {GOOGLE_CLIENT_ID && (
              <div className="google-slot">
                <div ref={googleBtnRef} />
              </div>
            )}
            {!googleReady && (
              <button type="button" className="btn btn-lg full google-signin-button"
                onClick={handleGoogleUnavailable} disabled={submitting}>
                <svg className="google-g" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
                  <path fill="#4285F4" d="M43.6 24.5c0-1.6-.1-3.1-.4-4.6H24v8.7h11c-.5 2.8-2.1 5.2-4.5 6.8v5.6h7.3c4.3-3.9 6.8-9.6 6.8-16.5z" />
                  <path fill="#34A853" d="M24 44c5.9 0 10.8-2 14.4-5.3l-7.3-5.6c-2 1.3-4.4 2.1-7.1 2.1-5.5 0-10.2-3.7-11.9-8.7H4.6v5.8C8.2 39.3 15.5 44 24 44z" />
                  <path fill="#FBBC05" d="M12.1 26.4a12 12 0 0 1 0-4.8v-5.8H4.6a20 20 0 0 0 0 16.4l7.5-5.8z" />
                  <path fill="#EA4335" d="M24 9.5c3.2 0 6.1 1.1 8.4 3.3l6.3-6.3C34.9 2.4 29.8 0 24 0 15.5 0 8.2 4.7 4.6 11.6l7.5 5.8C13.8 12.9 18.5 9.5 24 9.5z" />
                </svg>
                <span>Continue with Google</span>
              </button>
            )}

            <p className="auth-foot">Accounts are created by your institution. Public sign-up is not available.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
