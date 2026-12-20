import React, { useEffect, useState } from 'react';
import { ShieldCheck, Users, FileText, Download, LayoutGrid, Megaphone, History } from 'lucide-react';
import { AppLayout } from '@/layouts/AppLayout';
import { api, extractErrorMessage } from '@/services/api';
import { toast } from '@/store/useToastStore';

export const AdminPanelPage: React.FC = () => {
  const [tab, setTab] = useState<'overview' | 'users' | 'templates' | 'audit' | 'announcements'>('overview');
  const [metrics, setMetrics] = useState<any>(null);
  const [popular, setPopular] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [templates, setTemplates] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [annTitle, setAnnTitle] = useState('');
  const [annMsg, setAnnMsg] = useState('');

  const loadOverview = () => {
    api.get('/admin/dashboard').then((r) => {
      setMetrics(r.data.data.metrics);
      setPopular(r.data.data.popularTemplates || []);
    }).catch((err) => toast.error(extractErrorMessage(err)));
  };

  useEffect(() => {
    loadOverview();
  }, []);

  useEffect(() => {
    if (tab === 'users') api.get('/admin/users').then((r) => setUsers(r.data.data.users || []));
    if (tab === 'templates') api.get('/admin/templates').then((r) => setTemplates(r.data.data.templates || []));
    if (tab === 'audit') api.get('/admin/audit-logs').then((r) => setLogs(r.data.data.logs || []));
  }, [tab]);

  const toggleUserStatus = async (u: any) => {
    const nextStatus = u.status === 'active' ? 'suspended' : 'active';
    try {
      await api.patch(`/admin/users/${u._id}/status`, { status: nextStatus });
      setUsers((prev) => prev.map((x) => (x._id === u._id ? { ...x, status: nextStatus } : x)));
      toast.success(`User ${nextStatus}.`);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const toggleTemplateActive = async (t: any) => {
    try {
      await api.put(`/admin/templates/${t._id}`, { isActive: !t.isActive });
      setTemplates((prev) => prev.map((x) => (x._id === t._id ? { ...x, isActive: !x.isActive } : x)));
      toast.success(`Template ${!t.isActive ? 'enabled' : 'disabled'}.`);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const postAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/admin/announcements', { title: annTitle, message: annMsg });
      setAnnTitle('');
      setAnnMsg('');
      toast.success('Platform announcement published!');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigoBrand/15 px-3 py-1 text-[11px] font-bold text-indigoBrand">
              <ShieldCheck size={13} /> Platform Governance
            </span>
            <h1 className="mt-2 font-display text-2xl font-extrabold text-midnight dark:text-white">Admin Management Panel</h1>
            <p className="text-xs text-slate-500">Privacy-safe analytics — private user CV contents are never accessible here.</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { k: 'overview', l: 'Analytics', i: ShieldCheck },
            { k: 'users', l: 'Users', i: Users },
            { k: 'templates', l: 'Templates', i: LayoutGrid },
            { k: 'announcements', l: 'Announcements', i: Megaphone },
            { k: 'audit', l: 'Audit Logs', i: History },
          ].map((t) => {
            const Icon = t.i;
            return (
              <button
                key={t.k}
                onClick={() => setTab(t.k as any)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                  tab === t.k ? 'bg-indigoBrand text-white' : 'bg-white border border-slate-200 text-slate-600 dark:bg-slate-900 dark:border-white/10 dark:text-slate-300'
                }`}
              >
                <Icon size={14} /> {t.l}
              </button>
            );
          })}
        </div>

        {tab === 'overview' && metrics && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: 'Total Users', val: metrics.totalUsers, icon: Users },
                { label: 'Active (30d)', val: metrics.activeUsers, icon: ShieldCheck },
                { label: 'Total CVs Created', val: metrics.totalResumes, icon: FileText },
                { label: 'Total Downloads', val: metrics.totalDownloads, icon: Download },
              ].map((m) => {
                const Icon = m.icon;
                return (
                  <div key={m.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card dark:border-white/10 dark:bg-slate-900">
                    <div className="flex justify-between items-center text-xs text-slate-500">
                      <span>{m.label}</span>
                      <Icon size={16} className="text-indigoBrand" />
                    </div>
                    <div className="mt-2 font-display text-3xl font-extrabold text-midnight dark:text-white">{m.val}</div>
                  </div>
                );
              })}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-slate-900">
              <h3 className="font-bold text-sm text-midnight dark:text-white mb-3">Popular Templates</h3>
              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                {popular.map((p) => (
                  <div key={p.templateId} className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                    <div className="font-bold text-xs text-midnight dark:text-white">{p.name}</div>
                    <div className="text-[11px] text-slate-500">{p.categoryLabel} • {p.usageCount || 0} uses</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'users' && (
          <div className="rounded-2xl border border-slate-200 bg-white overflow-x-auto dark:border-white/10 dark:bg-slate-900">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-500 dark:border-white/10 dark:bg-slate-800">
                <tr>
                  <th className="px-4 py-3">Name</th><th className="px-4 py-3">Email</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/10">
                {users.map((u) => (
                  <tr key={u._id}>
                    <td className="px-4 py-3 font-semibold">{u.firstName} {u.lastName}</td>
                    <td className="px-4 py-3">{u.email}</td>
                    <td className="px-4 py-3 capitalize">{u.role}</td>
                    <td className="px-4 py-3"><span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${u.status === 'active' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>{u.status}</span></td>
                    <td className="px-4 py-3">
                      <button onClick={() => toggleUserStatus(u)} className="text-indigoBrand font-semibold hover:underline">
                        {u.status === 'active' ? 'Suspend' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'templates' && (
          <div className="rounded-2xl border border-slate-200 bg-white overflow-x-auto dark:border-white/10 dark:bg-slate-900">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-500 dark:border-white/10 dark:bg-slate-800">
                <tr><th className="px-4 py-3">Name</th><th className="px-4 py-3">Category</th><th className="px-4 py-3">Uses</th><th className="px-4 py-3">Active</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/10">
                {templates.map((t) => (
                  <tr key={t._id}>
                    <td className="px-4 py-3 font-semibold">{t.name}</td>
                    <td className="px-4 py-3">{t.categoryLabel}</td>
                    <td className="px-4 py-3">{t.usageCount || 0}</td>
                    <td className="px-4 py-3">
                      <button onClick={() => toggleTemplateActive(t)} className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${t.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-200 text-slate-600'}`}>
                        {t.isActive ? 'Enabled' : 'Disabled'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'announcements' && (
          <form onSubmit={postAnnouncement} className="max-w-lg rounded-2xl border border-slate-200 bg-white p-6 space-y-3 dark:border-white/10 dark:bg-slate-900">
            <h3 className="font-bold text-sm">Publish Global Announcement</h3>
            <input required className="input-field text-xs" placeholder="Announcement title" value={annTitle} onChange={(e) => setAnnTitle(e.target.value)} />
            <textarea required rows={3} className="input-field text-xs" placeholder="Message for all registered users…" value={annMsg} onChange={(e) => setAnnMsg(e.target.value)} />
            <button type="submit" className="btn-primary text-xs">Publish Announcement</button>
          </form>
        )}

        {tab === 'audit' && (
          <div className="rounded-2xl border border-slate-200 bg-white overflow-x-auto dark:border-white/10 dark:bg-slate-900">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-500 dark:border-white/10 dark:bg-slate-800">
                <tr><th className="px-4 py-3">Action</th><th className="px-4 py-3">Actor</th><th className="px-4 py-3">Time</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/10">
                {logs.map((l) => (
                  <tr key={l._id}>
                    <td className="px-4 py-3 font-mono font-bold text-[11px] text-indigoBrand">{l.action}</td>
                    <td className="px-4 py-3">{l.actorEmail || 'system'}</td>
                    <td className="px-4 py-3 text-slate-500">{new Date(l.createdAt).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AppLayout>
  );
};
