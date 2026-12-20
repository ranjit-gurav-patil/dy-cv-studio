import React, { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, LogIn, AlertCircle } from 'lucide-react';
import { loginSchema } from '@shared/schemas';
import { api, extractErrorMessage } from '@/services/api';
import { useAuthStore } from '@/store/useAuthStore';
import { toast } from '@/store/useToastStore';
import { AuthShell } from './AuthShell';

type LoginForm = { email: string; password: string };

const OAUTH_ERRORS: Record<string, string> = {
  google_not_configured: 'Google OAuth credentials are not configured yet on this server. Use email/password login or configure GOOGLE_CLIENT_ID in backend/.env.',
  oauth_failed: 'Single sign-on did not complete. Please try again.',
};

const GOOGLE_AUTH_URL = `${import.meta.env.VITE_API_URL || '/api'}/auth/google`;

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const [showPw, setShowPw] = useState(false);
  const [serverError, setServerError] = useState<string>(OAUTH_ERRORS[params.get('error') || ''] || '');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({ resolver: zodResolver(loginSchema) });

  if (user) {
    const target = (location.state as any)?.from || '/dashboard';
    return <Navigate to={target} replace />;
  }

  const onSubmit = async (data: LoginForm) => {
    setServerError('');
    try {
      const res = await api.post('/auth/login', data);
      const { user, accessToken } = res.data.data;
      setUser(user, accessToken);
      toast.success(`Welcome back, ${user.firstName}!`);
      const target = (location.state as any)?.from || '/dashboard';
      navigate(target, { replace: true });
    } catch (err) {
      setServerError(extractErrorMessage(err, 'Invalid email or password.'));
    }
  };

  return (
    <AuthShell title="Welcome back" subtitle="Sign in to access your profile, templates, and saved CVs.">
      {serverError && (
        <div className="mb-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-300">
          <AlertCircle size={15} className="mt-0.5 shrink-0" />
          <span>{serverError}</span>
        </div>
      )}

      <div className="mb-5">
        <a
          href={GOOGLE_AUTH_URL}
          className="btn-secondary w-full text-xs py-2.5"
        >
          <span className="font-extrabold text-[#4285F4]">G</span> Continue with Google
        </a>
      </div>

      <div className="relative my-5 flex items-center">
        <div className="flex-1 border-t border-slate-200 dark:border-slate-700" />
        <span className="px-3 text-[11px] font-medium uppercase tracking-wider text-slate-400">or email</span>
        <div className="flex-1 border-t border-slate-200 dark:border-slate-700" />
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-midnight dark:text-slate-200">Email Address</label>
          <input type="email" className="input-field" placeholder="you@example.com" {...register('email')} />
          {errors.email && <p className="mt-1 text-xs text-rose-500">{errors.email.message}</p>}
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-semibold text-midnight dark:text-slate-200">Password</label>
            <Link to="/forgot-password" className="text-xs font-semibold text-indigoBrand hover:underline">
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <input
              type={showPw ? 'text' : 'password'}
              className="input-field pr-10"
              placeholder="Enter your password"
              {...register('password')}
            />
            <button
              type="button"
              onClick={() => setShowPw(!showPw)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {errors.password && <p className="mt-1 text-xs text-rose-500">{errors.password.message}</p>}
        </div>

        <button type="submit" disabled={isSubmitting} className="btn-primary w-full py-3">
          <LogIn size={16} /> {isSubmitting ? 'Signing in…' : 'Sign In'}
        </button>
      </form>

      <p className="mt-6 text-center text-xs text-slate-500">
        New to Dysonway CV Studio?{' '}
        <Link to="/register" className="font-semibold text-indigoBrand hover:underline">
          Create your free account
        </Link>
      </p>
    </AuthShell>
  );
};
