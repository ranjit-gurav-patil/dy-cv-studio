import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Trash2, Clock } from 'lucide-react';
import { AppLayout } from '@/layouts/AppLayout';
import { useAuthStore } from '@/store/useAuthStore';
import { api, extractErrorMessage } from '@/services/api';
import { toast } from '@/store/useToastStore';

export const SettingsPage: React.FC = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [loginHistory, setLoginHistory] = useState<any[]>([]);
  const [sessionCount, setSessionCount] = useState(1);

  useEffect(() => {
    api
      .get('/auth/me')
      .then((res) => {
        setLoginHistory(res.data.data.loginHistory || []);
        setSessionCount(res.data.data.sessionCount || 1);
      })
      .catch(() => undefined);
  }, []);

  const handleDeleteAccount = async () => {
    const confirm = window.prompt('Type DELETE to permanently delete your account, master profile, and all resumes:');
    if (confirm !== 'DELETE') return;
    try {
      await api.delete('/auth/account');
      await logout();
      toast.info('Account permanently deleted.');
      navigate('/');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  return (
    <AppLayout>
      <div className="space-y-6 max-w-3xl">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-midnight dark:text-white">Account & Security</h1>
          <p className="text-xs text-slate-500 mt-1">Manage your sessions, connected sign-in providers, and data privacy.</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 dark:border-white/10 dark:bg-slate-900">
          <div className="flex items-center gap-2 font-bold text-sm text-midnight dark:text-white">
            <Shield size={16} className="text-indigoBrand" /> Account Overview
          </div>
          <div className="grid gap-3 sm:grid-cols-2 text-xs">
            <div><span className="text-slate-400">Name</span><p className="font-semibold text-midnight dark:text-white">{user?.firstName} {user?.lastName}</p></div>
            <div><span className="text-slate-400">Email</span><p className="font-semibold text-midnight dark:text-white">{user?.email}</p></div>
            <div><span className="text-slate-400">Role</span><p className="font-semibold capitalize text-midnight dark:text-white">{user?.role}</p></div>
            <div><span className="text-slate-400">Active Sessions</span><p className="font-semibold text-midnight dark:text-white">{sessionCount} device(s)</p></div>
            <div><span className="text-slate-400">Providers</span><p className="font-semibold capitalize text-midnight dark:text-white">{(user?.authProviders || ['local']).join(', ')}</p></div>
            <div><span className="text-slate-400">Email Verified</span><p className="font-semibold text-midnight dark:text-white">{user?.emailVerified ? 'Verified' : 'Pending verification'}</p></div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3 dark:border-white/10 dark:bg-slate-900">
          <h3 className="flex items-center gap-2 font-bold text-sm text-midnight dark:text-white">
            <Clock size={16} className="text-indigoBrand" /> Recent Login History
          </h3>
          {loginHistory.length === 0 ? (
            <p className="text-xs text-slate-400">No login events recorded yet.</p>
          ) : (
            <ul className="divide-y divide-slate-100 text-xs dark:divide-white/10">
              {loginHistory.map((h, i) => (
                <li key={i} className="flex items-center justify-between py-2">
                  <span className="capitalize font-medium text-midnight dark:text-slate-200">{h.provider} sign-in {h.success ? '✓' : '✕'}</span>
                  <span className="text-slate-400">{new Date(h.at).toLocaleString()}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-6 space-y-3 dark:border-rose-900 dark:bg-rose-950/30">
          <h3 className="font-bold text-sm text-rose-700 dark:text-rose-400">Danger Zone — Permanent Account Deletion</h3>
          <p className="text-xs text-rose-600/90 dark:text-rose-300/80">
            Deleting your account permanently removes your profile, resumes, versions, custom themes, and download history.
          </p>
          <button onClick={handleDeleteAccount} className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 transition">
            <Trash2 size={14} /> Delete My Account
          </button>
        </div>
      </div>
    </AppLayout>
  );
};
