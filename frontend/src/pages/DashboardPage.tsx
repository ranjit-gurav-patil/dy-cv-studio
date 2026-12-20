import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Plus,
  FileText,
  Download,
  Heart,
  Sparkles,
  Copy,
  Trash2,
  Edit3,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { AppLayout } from '@/layouts/AppLayout';
import { TemplateThumbnail } from '@/components/common/TemplateThumbnail';
import { useAuthStore } from '@/store/useAuthStore';
import { api, extractErrorMessage } from '@/services/api';
import { toast } from '@/store/useToastStore';
import { getTemplateById, TEMPLATE_CATALOG } from '@/templates/templateCatalog';

export const DashboardPage: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const navigate = useNavigate();

  const [resumes, setResumes] = useState<any[]>([]);
  const [completion, setCompletion] = useState<{ percentage: number; strengthLabel: string; recommendations: any[] }>({
    percentage: 0,
    strengthLabel: 'Getting Started',
    recommendations: [],
  });
  const [downloads, setDownloads] = useState<any[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const [showCreate, setShowCreate] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newRole, setNewRole] = useState('');
  const [newCompany, setNewCompany] = useState('');
  const [newTemplateId, setNewTemplateId] = useState('modern-01');
  const [creating, setCreating] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [rRes, pRes, dRes, fRes] = await Promise.all([
        api.get('/resumes'),
        api.get('/profile'),
        api.get('/export/history').catch(() => ({ data: { data: { history: [] } } })),
        api.get('/templates/favorites/mine').catch(() => ({ data: { data: { favoriteIds: [] } } })),
      ]);
      setResumes(rRes.data.data.resumes || []);
      if (pRes.data.data.completion) setCompletion(pRes.data.data.completion);
      setDownloads(dRes.data.data.history || []);
      setFavoriteIds(fRes.data.data.favoriteIds || []);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Unable to load dashboard data.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setCreating(true);
    try {
      const tpl = getTemplateById(newTemplateId);
      const res = await api.post('/resumes', {
        title: newTitle.trim(),
        targetRole: newRole.trim(),
        targetCompany: newCompany.trim(),
        templateId: tpl.id,
        design: tpl.defaultDesign,
      });
      toast.success('CV created from your master profile!');
      navigate(`/editor/${res.data.data.resume._id}`);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setCreating(false);
    }
  };

  const handleDuplicate = async (id: string) => {
    try {
      await api.post(`/resumes/${id}/duplicate`);
      toast.success('CV duplicated!');
      loadAll();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const handleRename = async (r: any) => {
    const next = window.prompt('Rename CV:', r.title);
    if (!next || next.trim() === r.title) return;
    try {
      await api.put(`/resumes/${r._id}`, { title: next.trim() });
      toast.success('CV renamed.');
      loadAll();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this CV? Your master profile will remain untouched.')) return;
    try {
      await api.delete(`/resumes/${id}`);
      toast.success('CV deleted.');
      loadAll();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const savedTemplates = TEMPLATE_CATALOG.filter((t) => favoriteIds.includes(t.id));

  return (
    <AppLayout>
      <div className="space-y-8">
        {/* Welcome Hero Banner */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-3xl bg-midnight-gradient p-6 sm:p-8 text-white mesh-dark shadow-paper"
        >
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-violetElectric">
                <Sparkles size={13} /> Welcome back
              </span>
              <h1 className="mt-3 font-display text-2xl sm:text-3xl font-extrabold">
                Hello, {user?.firstName}! Ready for your next opportunity?
              </h1>
              <p className="mt-1.5 text-sm text-slate-300 max-w-xl">
                Keep your master profile updated once and generate tailored CVs across 100+ stunning templates for free.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <button onClick={() => setShowCreate(true)} className="btn-primary px-5 py-3 shadow-glow-violet">
                <Plus size={16} /> Quick Create CV
              </button>
              <Link to="/profile" className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-3 text-sm font-semibold text-white hover:bg-white/20 transition">
                Complete Profile
              </Link>
            </div>
          </div>
        </motion.div>

        {/* Stat Widgets */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card dark:border-white/10 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Profile Strength</span>
              <CheckCircle2 size={17} className="text-emerald-500" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-display text-3xl font-extrabold text-midnight dark:text-white">{completion.percentage}%</span>
              <span className="text-xs font-semibold text-indigoBrand">{completion.strengthLabel}</span>
            </div>
            <div className="mt-3 h-2 rounded-full bg-slate-100 overflow-hidden dark:bg-slate-800">
              <div className="h-full rounded-full bg-brand-gradient transition-all duration-500" style={{ width: `${completion.percentage}%` }} />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card dark:border-white/10 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Total CVs Created</span>
              <FileText size={17} className="text-indigoBrand" />
            </div>
            <div className="mt-2 font-display text-3xl font-extrabold text-midnight dark:text-white">{resumes.length}</div>
            <p className="mt-2 text-xs text-slate-500">Unlimited job-specific versions</p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card dark:border-white/10 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Total Exports</span>
              <Download size={17} className="text-violetElectric" />
            </div>
            <div className="mt-2 font-display text-3xl font-extrabold text-midnight dark:text-white">{downloads.length}</div>
            <p className="mt-2 text-xs text-slate-500">PDF & DOCX downloads</p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card dark:border-white/10 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Saved Templates</span>
              <Heart size={17} className="text-rose-500" />
            </div>
            <div className="mt-2 font-display text-3xl font-extrabold text-midnight dark:text-white">{favoriteIds.length}</div>
            <Link to="/templates" className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-indigoBrand hover:underline">
              Explore 100+ <ArrowRight size={12} />
            </Link>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* My CVs Grid */}
          <div className="lg:col-span-8 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-midnight dark:text-white">Your CVs & Versions</h2>
              <button onClick={() => setShowCreate(true)} className="text-xs font-semibold text-indigoBrand hover:underline inline-flex items-center gap-1">
                <Plus size={14} /> New CV
              </button>
            </div>

            {loading ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {[1, 2].map((i) => (
                  <div key={i} className="h-44 animate-pulse rounded-2xl bg-slate-200/70 dark:bg-slate-800" />
                ))}
              </div>
            ) : resumes.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
                <FileText size={34} className="mx-auto text-slate-300" />
                <h3 className="mt-3 font-bold text-midnight dark:text-white">Create your first CV</h3>
                <p className="mt-1 text-sm text-slate-500">Pick any template and we’ll populate it automatically with your master profile.</p>
                <button onClick={() => setShowCreate(true)} className="btn-primary mt-5">
                  <Plus size={16} /> Create My First CV
                </button>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {resumes.map((r) => {
                  const tpl = getTemplateById(r.templateId);
                  return (
                    <div
                      key={r._id}
                      className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-4 shadow-card transition hover:border-indigoBrand/40 dark:border-white/10 dark:bg-slate-900"
                    >
                      <div className="flex gap-3.5">
                        <div className="shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-50 dark:border-slate-700">
                          <TemplateThumbnail template={tpl} scale={0.115} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <Link to={`/editor/${r._id}`} className="font-bold text-sm text-midnight hover:text-indigoBrand line-clamp-1 dark:text-white">
                            {r.title}
                          </Link>
                          <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                            {r.targetRole || tpl.name}
                            {r.targetCompany ? ` @ ${r.targetCompany}` : ''}
                          </p>
                          <p className="mt-2 inline-flex items-center gap-1 text-[11px] text-slate-400">
                            <Clock size={11} /> Updated {new Date(r.updatedAt).toLocaleDateString()}
                          </p>
                          <div className="mt-1.5 flex items-center gap-2 text-[10px]">
                            <span className="rounded-full bg-lavenderSoft px-2 py-0.5 font-semibold text-indigoBrand dark:bg-indigoBrand/20 dark:text-violetElectric">
                              v{r.versionNumber || 1}
                            </span>
                            <span className="text-slate-400">{r.downloadCount || 0} exports</span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-white/10">
                        <Link to={`/editor/${r._id}`} className="text-xs font-bold text-indigoBrand hover:underline inline-flex items-center gap-1">
                          <Edit3 size={13} /> Open Editor
                        </Link>
                        <div className="flex items-center gap-1">
                          <button onClick={() => handleRename(r)} title="Rename" className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-midnight dark:hover:bg-slate-800">
                            <Edit3 size={14} />
                          </button>
                          <button onClick={() => handleDuplicate(r._id)} title="Duplicate" className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-indigoBrand dark:hover:bg-slate-800">
                            <Copy size={14} />
                          </button>
                          <button onClick={() => handleDelete(r._id)} title="Delete" className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Column: Recommendations + Downloads */}
          <div className="lg:col-span-4 space-y-6">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card dark:border-white/10 dark:bg-slate-900">
              <h3 className="font-bold text-sm text-midnight dark:text-white flex items-center gap-2">
                <AlertCircle size={16} className="text-indigoBrand" /> Profile Recommendations
              </h3>
              {completion.recommendations.length === 0 ? (
                <p className="mt-3 text-xs text-emerald-600 font-medium">All-star profile! Every core section is populated.</p>
              ) : (
                <ul className="mt-3 space-y-2.5">
                  {completion.recommendations.map((rec, i) => (
                    <li key={i} className="flex items-start justify-between gap-2 rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-800/60">
                      <span className="text-slate-600 dark:text-slate-300">{rec.message}</span>
                      <Link to={`/profile?tab=${rec.section}`} className="shrink-0 font-bold text-indigoBrand hover:underline">
                        Fix
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card dark:border-white/10 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm text-midnight dark:text-white">Recent Downloads</h3>
                <Link to="/exports" className="text-[11px] font-semibold text-indigoBrand hover:underline">All</Link>
              </div>
              {downloads.length === 0 ? (
                <p className="mt-3 text-xs text-slate-400">No exports yet. Open any CV to download PDF or DOCX.</p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {downloads.slice(0, 4).map((d) => (
                    <li key={d._id} className="flex items-center justify-between text-xs py-1.5 border-b border-slate-100 last:border-0 dark:border-white/10">
                      <span className="truncate font-medium text-midnight dark:text-slate-200">{d.resumeTitle}</span>
                      <span className="uppercase text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {d.format}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {savedTemplates.length > 0 && (
              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card dark:border-white/10 dark:bg-slate-900">
                <h3 className="font-bold text-sm text-midnight dark:text-white mb-3">Saved Templates</h3>
                <div className="grid grid-cols-2 gap-2.5">
                  {savedTemplates.slice(0, 4).map((t) => (
                    <button
                      key={t.id}
                      onClick={() => { setNewTemplateId(t.id); setShowCreate(true); }}
                      className="rounded-xl border border-slate-200 p-2 text-left hover:border-indigoBrand transition dark:border-slate-700"
                    >
                      <div className="text-[11px] font-bold truncate text-midnight dark:text-white">{t.name}</div>
                      <div className="text-[10px] text-slate-400 truncate">{t.categoryLabel}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Create Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl dark:bg-slate-900">
            <h2 className="font-display text-xl font-extrabold text-midnight dark:text-white">Create a New CV</h2>
            <p className="mt-1 text-xs text-slate-500">Populated automatically from your master profile snapshot.</p>
            <form onSubmit={handleCreate} className="mt-5 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold">CV Title *</label>
                <input required className="input-field" placeholder="e.g., Senior Frontend Engineer — Stripe" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Target Role</label>
                  <input className="input-field" placeholder="e.g., Staff Engineer" value={newRole} onChange={(e) => setNewRole(e.target.value)} />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Target Company</label>
                  <input className="input-field" placeholder="Optional" value={newCompany} onChange={(e) => setNewCompany(e.target.value)} />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Starting Template</label>
                <select className="input-field" value={newTemplateId} onChange={(e) => setNewTemplateId(e.target.value)}>
                  {TEMPLATE_CATALOG.map((t) => (
                    <option key={t.id} value={t.id}>{t.name} ({t.categoryLabel})</option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-2.5 pt-3">
                <button type="button" onClick={() => setShowCreate(false)} className="btn-secondary">Cancel</button>
                <button type="submit" disabled={creating} className="btn-primary">{creating ? 'Creating…' : 'Create & Edit'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppLayout>
  );
};
