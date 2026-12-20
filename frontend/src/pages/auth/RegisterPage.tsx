import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, UserPlus } from 'lucide-react';
import { registerSchema } from '@shared/schemas';
import { APP_COUNTRIES } from '@shared/constants';
import { api, extractErrorMessage } from '@/services/api';
import { useAuthStore } from '@/store/useAuthStore';
import { toast } from '@/store/useToastStore';
import { AuthShell } from './AuthShell';

const GOOGLE_AUTH_URL = `${import.meta.env.VITE_API_URL || '/api'}/auth/google`;

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<any>({
    resolver: zodResolver(registerSchema),
    defaultValues: { acceptTerms: false, country: 'United States' },
  });

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  const onSubmit = async (data: any) => {
    setServerError('');
    try {
      const res = await api.post('/auth/register', data);
      const { user, accessToken } = res.data.data;
      setUser(user, accessToken);
      toast.success('Welcome to Dysonway CV Studio! Let’s build your profile.');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setServerError(extractErrorMessage(err, 'Could not complete registration.'));
    }
  };

  return (
    <AuthShell title="Create your free account" subtitle="Everything in Dysonway CV Studio is completely free for registered users.">
      {serverError && (
        <div className="mb-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-300">
          <AlertCircle size={15} className="mt-0.5 shrink-0" />
          <span>{serverError}</span>
        </div>
      )}

      <div className="mb-4">
        <a href={GOOGLE_AUTH_URL} className="btn-secondary w-full text-xs py-2.5 whitespace-nowrap">
          <span className="font-extrabold text-[#4285F4]">G</span> Continue with Google
        </a>
      </div>

      <div className="relative my-4 flex items-center">
        <div className="flex-1 border-t border-slate-200 dark:border-slate-700" />
        <span className="px-3 text-[11px] font-medium uppercase tracking-wider text-slate-400">or register with email</span>
        <div className="flex-1 border-t border-slate-200 dark:border-slate-700" />
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-midnight dark:text-slate-200">First Name *</label>
            <input className="input-field py-2 text-xs" placeholder="First" {...register('firstName')} />
            {errors.firstName && <p className="mt-0.5 text-[11px] text-rose-500">{String(errors.firstName.message)}</p>}
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-midnight dark:text-slate-200">Middle</label>
            <input className="input-field py-2 text-xs" placeholder="Optional" {...register('middleName')} />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-midnight dark:text-slate-200">Last Name *</label>
            <input className="input-field py-2 text-xs" placeholder="Last" {...register('lastName')} />
            {errors.lastName && <p className="mt-0.5 text-[11px] text-rose-500">{String(errors.lastName.message)}</p>}
          </div>
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-semibold text-midnight dark:text-slate-200">Email Address *</label>
          <input type="email" className="input-field py-2 text-xs" placeholder="you@example.com" {...register('email')} />
          {errors.email && <p className="mt-0.5 text-[11px] text-rose-500">{String(errors.email.message)}</p>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-midnight dark:text-slate-200">Password *</label>
            <input type="password" className="input-field py-2 text-xs" placeholder="8+ chars, A-Z & 0-9" {...register('password')} />
            {errors.password && <p className="mt-0.5 text-[11px] text-rose-500">{String(errors.password.message)}</p>}
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-midnight dark:text-slate-200">Confirm Password *</label>
            <input type="password" className="input-field py-2 text-xs" placeholder="Re-enter" {...register('confirmPassword')} />
            {errors.confirmPassword && <p className="mt-0.5 text-[11px] text-rose-500">{String(errors.confirmPassword.message)}</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-midnight dark:text-slate-200">Mobile Number</label>
            <input className="input-field py-2 text-xs" placeholder="+1 555 0100" {...register('mobile')} />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-midnight dark:text-slate-200">Country</label>
            <select className="input-field py-2 text-xs" {...register('country')}>
              {APP_COUNTRIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        <label className="flex items-start gap-2.5 pt-1 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
          <input type="checkbox" className="mt-0.5 rounded border-slate-300 text-indigoBrand focus:ring-indigoBrand" {...register('acceptTerms')} />
          <span>I agree to the Dysonway CV Studio Terms of Service and Privacy Policy.</span>
        </label>
        {errors.acceptTerms && <p className="text-[11px] text-rose-500">{String(errors.acceptTerms.message)}</p>}

        <button type="submit" disabled={isSubmitting} className="btn-primary w-full py-3 mt-1">
          <UserPlus size={16} /> {isSubmitting ? 'Creating account…' : 'Create Free Account'}
        </button>
      </form>

      <p className="mt-5 text-center text-xs text-slate-500">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-indigoBrand hover:underline">Sign in</Link>
      </p>
    </AuthShell>
  );
};
