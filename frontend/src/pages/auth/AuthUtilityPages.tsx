import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, MailCheck } from 'lucide-react';
import { api, extractErrorMessage } from '@/services/api';
import { useAuthStore } from '@/store/useAuthStore';
import { toast } from '@/store/useToastStore';
import { AuthShell } from './AuthShell';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setSent(true);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Reset your password" subtitle="Enter your account email and we’ll send a secure reset link.">
      {sent ? (
        <div className="space-y-4 text-center py-4">
          <MailCheck size={40} className="mx-auto text-emerald-500" />
          <p className="text-sm text-slate-600 dark:text-slate-300">
            If an account exists for <strong>{email}</strong>, a password reset link has been dispatched.
          </p>
          <Link to="/login" className="btn-primary w-full">Return to Sign In</Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="input-field" placeholder="you@example.com" />
          <button type="submit" disabled={loading} className="btn-primary w-full">{loading ? 'Sending…' : 'Send Reset Link'}</button>
          <p className="text-center text-xs text-slate-500"><Link to="/login" className="text-indigoBrand font-semibold hover:underline">Back to Sign In</Link></p>
        </form>
      )}
    </AuthShell>
  );
};

export const ResetPasswordPage: React.FC = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/reset-password', { token: params.get('token') || '', password, confirmPassword });
      toast.success('Password updated! Please log in.');
      navigate('/login');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Choose a new password" subtitle="Use at least 8 characters with an uppercase letter and number.">
      <form onSubmit={handleSubmit} className="space-y-4">
        <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="input-field" placeholder="New password" />
        <input type="password" required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="input-field" placeholder="Confirm new password" />
        <button type="submit" disabled={loading} className="btn-primary w-full">{loading ? 'Updating…' : 'Update Password'}</button>
      </form>
    </AuthShell>
  );
};

export const VerifyEmailPage: React.FC = () => {
  const [params] = useSearchParams();
  const [status, setStatus] = useState<'loading' | 'ok' | 'error'>('loading');

  useEffect(() => {
    const token = params.get('token');
    if (!token) { setStatus('error'); return; }
    api.post('/auth/verify-email', { token }).then(() => setStatus('ok')).catch(() => setStatus('error'));
  }, [params]);

  return (
    <AuthShell title="Email verification" subtitle="Confirming your Dysonway CV Studio address.">
      <div className="text-center py-6 space-y-4">
        {status === 'loading' && <p className="text-sm text-slate-500">Verifying…</p>}
        {status === 'ok' && (
          <>
            <CheckCircle2 size={42} className="mx-auto text-emerald-500" />
            <p className="text-sm font-medium text-emerald-700">Your email has been verified!</p>
            <Link to="/dashboard" className="btn-primary w-full">Go to Dashboard</Link>
          </>
        )}
        {status === 'error' && (
          <>
            <p className="text-sm text-rose-600">Verification link is invalid or expired.</p>
            <Link to="/login" className="btn-secondary w-full">Back to Login</Link>
          </>
        )}
      </div>
    </AuthShell>
  );
};

export const OAuthCallbackPage: React.FC = () => {
  const navigate = useNavigate();
  const bootstrap = useAuthStore((s) => s.bootstrap);
  const startedRef = React.useRef(false);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    const finish = async () => {
      if (!useAuthStore.getState().user) {
        await bootstrap(true);
      }
      if (useAuthStore.getState().user) {
        toast.success('Signed in! Review any imported profile fields inside Master Profile.');
        navigate('/dashboard', { replace: true });
      } else {
        toast.error('Could not complete sign-in. Please try again.');
        navigate('/login', { replace: true });
      }
    };
    finish();
  }, [bootstrap, navigate]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-[#0B0F1A]">
      <div className="flex flex-col items-center gap-3">
        <div className="h-9 w-9 animate-spin rounded-full border-4 border-indigoBrand/20 border-t-indigoBrand" />
        <p className="text-sm font-medium text-slate-500">Completing secure sign-in…</p>
      </div>
    </div>
  );
};
