import React, { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  User,
  FileText,
  Briefcase,
  GraduationCap,
  Sparkles,
  FolderGit2,
  Award,
  Trophy,
  Globe,
  Layers,
  SlidersHorizontal,
  Plus,
  Trash2,
  Copy,
  ChevronUp,
  ChevronDown,
  Save,
  Download,
  Upload,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { AppLayout } from '@/layouts/AppLayout';
import { CustomSectionsEditor } from '@/features/profile/CustomSectionsEditor';
import { AdditionalSectionsEditor } from '@/features/profile/AdditionalSectionsEditor';
import { api, extractErrorMessage } from '@/services/api';
import { toast } from '@/store/useToastStore';
import { MONTHS, EMPLOYMENT_TYPES, SKILL_CATEGORIES } from '@shared/constants';
import type { UserProfileData } from '@shared/types';
import { createEmptyProfile } from '@/utils/sampleProfile';

const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

const TABS = [
  { key: 'personal', label: 'Personal Info', icon: User },
  { key: 'summary', label: 'Summary', icon: FileText },
  { key: 'experience', label: 'Experience', icon: Briefcase },
  { key: 'education', label: 'Education', icon: GraduationCap },
  { key: 'skills', label: 'Skills', icon: Sparkles },
  { key: 'projects', label: 'Projects', icon: FolderGit2 },
  { key: 'certifications', label: 'Certifications', icon: Award },
  { key: 'achievements', label: 'Achievements', icon: Trophy },
  { key: 'languages', label: 'Languages', icon: Globe },
  { key: 'additional', label: '24+ Extra Sections', icon: Layers },
  { key: 'custom', label: 'Custom Fields', icon: SlidersHorizontal },
];

export const ProfileBuilderPage: React.FC = () => {
  const [params, setParams] = useSearchParams();
  const activeTab = params.get('tab') || 'personal';
  const [profile, setProfile] = useState<UserProfileData>(createEmptyProfile());
  const [completion, setCompletion] = useState(0);
  const [pendingImport, setPendingImport] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const dirtyRef = useRef(false);
  const timerRef = useRef<any>(null);

  useEffect(() => {
    api
      .get('/profile')
      .then((res) => {
        const p = res.data.data.profile;
        setProfile({
          ...createEmptyProfile(),
          ...p,
          personalInfo: { otherSocials: [], hiddenFields: [], ...(p.personalInfo || {}) },
          summary: { id: 'default', label: 'Primary Summary', keyStrengths: [], ...(p.summary || {}) },
        });
        setCompletion(res.data.data.completion?.percentage ?? p.completionPercentage ?? 0);
        setPendingImport(p.importedPendingReview || null);
      })
      .catch((err) => toast.error(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const persist = async (next: UserProfileData, clearPending = false) => {
    setSaveState('saving');
    try {
      const res = await api.put('/profile', { ...next, clearImportedPendingReview: clearPending });
      setCompletion(res.data.data.completion?.percentage ?? completion);
      setSaveState('saved');
      dirtyRef.current = false;
    } catch (err) {
      setSaveState('error');
      toast.error(extractErrorMessage(err, 'Autosave failed.'));
    }
  };

  const updateProfile = (updater: (prev: UserProfileData) => UserProfileData) => {
    setProfile((prev) => {
      const next = updater(prev);
      dirtyRef.current = true;
      setSaveState('idle');
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => persist(next), 900);
      return next;
    });
  };

  const moveItem = <T,>(arr: T[], idx: number, dir: -1 | 1): T[] => {
    const next = [...arr];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return arr;
    [next[idx], next[target]] = [next[target], next[idx]];
    return next;
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    fd.append('purpose', 'profile-photo');
    try {
      const res = await api.post('/uploads', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      const url = res.data.data.url;
      updateProfile((p) => ({ ...p, personalInfo: { ...p.personalInfo, profilePhoto: url } }));
      toast.success('Profile photo uploaded!');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Upload failed.'));
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(profile, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'dysonway-master-profile.json';
    a.click();
    toast.success('Master profile backed up as JSON.');
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const res = await api.post('/profile/import', { data: parsed, mode: 'replace' });
      setProfile(res.data.data.profile);
      setCompletion(res.data.data.completion?.percentage ?? 0);
      toast.success('Profile JSON imported!');
    } catch (err) {
      toast.error('Invalid JSON backup file.');
    }
  };

  const applyPendingImport = () => {
    if (!pendingImport) return;
    const next: UserProfileData = {
      ...profile,
      personalInfo: {
        ...profile.personalInfo,
        firstName: profile.personalInfo.firstName || pendingImport.firstName || '',
        lastName: profile.personalInfo.lastName || pendingImport.lastName || '',
        email: profile.personalInfo.email || pendingImport.email || '',
        profilePhoto: profile.personalInfo.profilePhoto || pendingImport.profilePhoto || '',
      },
    };
    setProfile(next);
    setPendingImport(null);
    persist(next, true);
    toast.success('Imported details merged without overwriting existing fields!');
  };

  const toggleSensitiveHide = (field: string) => {
    updateProfile((p) => {
      const set = new Set(p.personalInfo.hiddenFields || []);
      if (set.has(field)) set.delete(field);
      else set.add(field);
      return { ...p, personalInfo: { ...p.personalInfo, hiddenFields: Array.from(set) } };
    });
  };

  const pi = profile.personalInfo;

  if (loading) {
    return (
      <AppLayout>
        <div className="py-20 text-center text-sm text-slate-500">Loading your master profile…</div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-extrabold text-midnight dark:text-white">Master Professional Profile</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Edit once, generate unlimited tailored CVs. Autosave is active ({completion}% complete).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {saveState === 'saving' && 'Saving…'}
              {saveState === 'saved' && <><CheckCircle2 size={13} className="text-emerald-500" /> Saved</>}
              {saveState === 'error' && <><AlertCircle size={13} className="text-rose-500" /> Error</>}
              {saveState === 'idle' && 'Autosave Ready'}
            </span>
            <button onClick={handleExportJson} className="btn-secondary py-2 px-3 text-xs"><Download size={14} /> JSON Backup</button>
            <label className="btn-secondary py-2 px-3 text-xs cursor-pointer">
              <Upload size={14} /> Import JSON
              <input type="file" accept=".json" className="hidden" onChange={handleImportJson} />
            </label>
            <button onClick={() => persist(profile)} className="btn-primary py-2 px-3.5 text-xs"><Save size={14} /> Save Now</button>
          </div>
        </div>

        {/* OAuth Import Consent Banner */}
        {pendingImport && (
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 rounded-2xl border border-indigoBrand/30 bg-lavenderSoft/70 p-4 text-xs dark:bg-indigoBrand/15">
            <div>
              <strong className="text-midnight dark:text-white">Imported details available from {pendingImport.source}:</strong>{' '}
              <span className="text-slate-600 dark:text-slate-300">
                {pendingImport.firstName} {pendingImport.lastName} ({pendingImport.email}). Existing fields are never overwritten without consent.
              </span>
            </div>
            <div className="flex gap-2 shrink-0">
              <button onClick={applyPendingImport} className="btn-primary py-1.5 px-3 text-xs">Fill Empty Fields</button>
              <button onClick={() => { setPendingImport(null); persist(profile, true); }} className="btn-secondary py-1.5 px-3 text-xs">Dismiss</button>
            </div>
          </div>
        )}

        {/* Layout */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Tabs sidebar */}
          <nav className="lg:col-span-3 flex lg:flex-col gap-1.5 overflow-x-auto pb-2 lg:pb-0">
            {TABS.map((t) => {
              const Icon = t.icon;
              const active = activeTab === t.key;
              return (
                <button
                  key={t.key}
                  onClick={() => setParams({ tab: t.key })}
                  className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                    active
                      ? 'bg-indigoBrand text-white shadow-sm'
                      : 'bg-white text-slate-600 hover:bg-lavenderSoft/60 border border-slate-200/70 dark:bg-slate-900 dark:border-white/10 dark:text-slate-300'
                  }`}
                >
                  <Icon size={15} /> {t.label}
                </button>
              );
            })}
          </nav>

          {/* Active Editor Surface */}
          <div className="lg:col-span-9 rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-7 shadow-card dark:border-white/10 dark:bg-slate-900">
            {/* PERSONAL INFO */}
            {activeTab === 'personal' && (
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-4 border-b border-slate-100 dark:border-white/10">
                  <div className="h-20 w-20 rounded-full bg-lavenderSoft flex items-center justify-center overflow-hidden border-2 border-indigoBrand/30 shrink-0">
                    {pi.profilePhoto ? <img src={pi.profilePhoto} alt="Avatar" className="h-full w-full object-cover" /> : <User size={30} className="text-indigoBrand" />}
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-midnight dark:text-white">Profile Photo</h3>
                    <p className="text-xs text-slate-500">Upload a crisp headshot (JPG, PNG, WEBP up to 5MB).</p>
                    <div className="mt-2 flex gap-2">
                      <label className="btn-secondary py-1.5 px-3 text-xs cursor-pointer">
                        Upload Photo
                        <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
                      </label>
                      {pi.profilePhoto && (
                        <button onClick={() => updateProfile((p) => ({ ...p, personalInfo: { ...p.personalInfo, profilePhoto: '' } }))} className="text-xs font-semibold text-rose-500 hover:underline">
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid gap-3.5 sm:grid-cols-3">
                  <div><label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">First Name</label><input className="input-field mt-1 py-2 text-xs" value={pi.firstName || ''} onChange={(e) => updateProfile((p) => ({ ...p, personalInfo: { ...p.personalInfo, firstName: e.target.value } }))} /></div>
                  <div><label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">Middle Name</label><input className="input-field mt-1 py-2 text-xs" value={pi.middleName || ''} onChange={(e) => updateProfile((p) => ({ ...p, personalInfo: { ...p.personalInfo, middleName: e.target.value } }))} /></div>
                  <div><label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">Last Name</label><input className="input-field mt-1 py-2 text-xs" value={pi.lastName || ''} onChange={(e) => updateProfile((p) => ({ ...p, personalInfo: { ...p.personalInfo, lastName: e.target.value } }))} /></div>
                  <div><label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">Professional Display Name</label><input className="input-field mt-1 py-2 text-xs" value={pi.displayName || ''} onChange={(e) => updateProfile((p) => ({ ...p, personalInfo: { ...p.personalInfo, displayName: e.target.value } }))} /></div>
                  <div className="sm:col-span-2"><label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">Professional Title / Headline</label><input className="input-field mt-1 py-2 text-xs" placeholder="e.g., Senior Full-Stack Engineer" value={pi.professionalTitle || ''} onChange={(e) => updateProfile((p) => ({ ...p, personalInfo: { ...p.personalInfo, professionalTitle: e.target.value } }))} /></div>
                  <div><label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">Email</label><input type="email" className="input-field mt-1 py-2 text-xs" value={pi.email || ''} onChange={(e) => updateProfile((p) => ({ ...p, personalInfo: { ...p.personalInfo, email: e.target.value } }))} /></div>
                  <div><label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">Mobile Number</label><input className="input-field mt-1 py-2 text-xs" value={pi.mobile || ''} onChange={(e) => updateProfile((p) => ({ ...p, personalInfo: { ...p.personalInfo, mobile: e.target.value } }))} /></div>
                  <div><label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">WhatsApp / Alt Phone</label><input className="input-field mt-1 py-2 text-xs" value={pi.whatsapp || ''} onChange={(e) => updateProfile((p) => ({ ...p, personalInfo: { ...p.personalInfo, whatsapp: e.target.value } }))} /></div>
                  <div><label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">City</label><input className="input-field mt-1 py-2 text-xs" value={pi.city || ''} onChange={(e) => updateProfile((p) => ({ ...p, personalInfo: { ...p.personalInfo, city: e.target.value } }))} /></div>
                  <div><label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">State / Province</label><input className="input-field mt-1 py-2 text-xs" value={pi.state || ''} onChange={(e) => updateProfile((p) => ({ ...p, personalInfo: { ...p.personalInfo, state: e.target.value } }))} /></div>
                  <div><label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">Country</label><input className="input-field mt-1 py-2 text-xs" value={pi.country || ''} onChange={(e) => updateProfile((p) => ({ ...p, personalInfo: { ...p.personalInfo, country: e.target.value } }))} /></div>
                  <div><label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">LinkedIn URL</label><input className="input-field mt-1 py-2 text-xs" value={pi.linkedinUrl || ''} onChange={(e) => updateProfile((p) => ({ ...p, personalInfo: { ...p.personalInfo, linkedinUrl: e.target.value } }))} /></div>
                  <div><label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">GitHub URL</label><input className="input-field mt-1 py-2 text-xs" value={pi.githubUrl || ''} onChange={(e) => updateProfile((p) => ({ ...p, personalInfo: { ...p.personalInfo, githubUrl: e.target.value } }))} /></div>
                  <div><label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">Portfolio / Website</label><input className="input-field mt-1 py-2 text-xs" value={pi.portfolioUrl || ''} onChange={(e) => updateProfile((p) => ({ ...p, personalInfo: { ...p.personalInfo, portfolioUrl: e.target.value } }))} /></div>
                  <div><label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">Behance / Dribbble</label><input className="input-field mt-1 py-2 text-xs" value={pi.behanceUrl || ''} onChange={(e) => updateProfile((p) => ({ ...p, personalInfo: { ...p.personalInfo, behanceUrl: e.target.value } }))} /></div>
                  <div><label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">Work Authorization</label><input className="input-field mt-1 py-2 text-xs" value={pi.workAuthorization || ''} onChange={(e) => updateProfile((p) => ({ ...p, personalInfo: { ...p.personalInfo, workAuthorization: e.target.value } }))} /></div>
                  <div><label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">Preferred Arrangement</label>
                    <select className="input-field mt-1 py-2 text-xs" value={pi.preferredWorkArrangement || ''} onChange={(e) => updateProfile((p) => ({ ...p, personalInfo: { ...p.personalInfo, preferredWorkArrangement: e.target.value as any } }))}>
                      <option value="">Select</option><option value="Remote">Remote</option><option value="Hybrid">Hybrid</option><option value="On-site">On-site</option><option value="Any">Any</option>
                    </select>
                  </div>
                </div>

                <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
                  <p className="text-xs font-bold text-midnight dark:text-white mb-2">Privacy: Hide fields from exported CV</p>
                  <div className="flex flex-wrap gap-3 text-xs">
                    {['mobile', 'location', 'email', 'linkedinUrl', 'githubUrl', 'portfolioUrl'].map((f) => (
                      <label key={f} className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input type="checkbox" checked={(pi.hiddenFields || []).includes(f)} onChange={() => toggleSensitiveHide(f)} />
                        Hide {f}
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* SUMMARY */}
            {activeTab === 'summary' && (
              <div className="space-y-4">
                <h3 className="font-bold text-base text-midnight dark:text-white">Professional Summary</h3>
                <div className="grid gap-3.5 sm:grid-cols-3">
                  <div className="sm:col-span-2"><label className="text-[11px] font-semibold">Headline</label><input className="input-field mt-1 text-xs" value={profile.summary.headline || ''} onChange={(e) => updateProfile((p) => ({ ...p, summary: { ...p.summary, headline: e.target.value } }))} /></div>
                  <div><label className="text-[11px] font-semibold">Years of Experience</label><input className="input-field mt-1 text-xs" placeholder="e.g., 6+ Years" value={profile.summary.yearsOfExperience || ''} onChange={(e) => updateProfile((p) => ({ ...p, summary: { ...p.summary, yearsOfExperience: e.target.value } }))} /></div>
                </div>
                <div>
                  <label className="text-[11px] font-semibold">Detailed Professional Summary</label>
                  <textarea rows={4} className="input-field mt-1 text-xs" placeholder="Summarize your career focus, impact, and core strengths…" value={profile.summary.detailedSummary || ''} onChange={(e) => updateProfile((p) => ({ ...p, summary: { ...p.summary, detailedSummary: e.target.value } }))} />
                </div>
                <div>
                  <label className="text-[11px] font-semibold">Career Objective (optional)</label>
                  <textarea rows={2} className="input-field mt-1 text-xs" value={profile.summary.careerObjective || ''} onChange={(e) => updateProfile((p) => ({ ...p, summary: { ...p.summary, careerObjective: e.target.value } }))} />
                </div>
                <div>
                  <label className="text-[11px] font-semibold">Key Strengths (comma-separated)</label>
                  <input className="input-field mt-1 text-xs" placeholder="System Architecture, Leadership, Growth Strategy" value={(profile.summary.keyStrengths || []).join(', ')} onChange={(e) => updateProfile((p) => ({ ...p, summary: { ...p.summary, keyStrengths: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) } }))} />
                </div>
              </div>
            )}

            {/* WORK EXPERIENCE */}
            {activeTab === 'experience' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-base text-midnight dark:text-white">Work Experience</h3>
                    <p className="text-xs text-slate-500">Add unlimited roles, achievements, tech stacks & promotions.</p>
                  </div>
                  <button
                    onClick={() => updateProfile((p) => ({
                      ...p,
                      experiences: [...p.experiences, { id: uid(), companyName: '', jobTitle: '', achievements: [], projectContributions: [], technologiesUsed: [], toolsUsed: [], promotions: [], customBullets: [] }],
                    }))}
                    className="btn-primary py-2 text-xs"
                  >
                    <Plus size={14} /> Add Experience
                  </button>
                </div>

                {profile.experiences.length === 0 && <p className="py-10 text-center text-xs text-slate-400">No experiences yet. Click Add Experience to begin.</p>}

                {profile.experiences.map((exp, idx) => (
                  <div key={exp.id} className="rounded-2xl border border-slate-200 p-4 space-y-3 dark:border-white/10">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-indigoBrand">{exp.jobTitle || `Role #${idx + 1}`}{exp.companyName ? ` @ ${exp.companyName}` : ''}</span>
                      <div className="flex items-center gap-1">
                        <button onClick={() => updateProfile((p) => ({ ...p, experiences: moveItem(p.experiences, idx, -1) }))} className="p-1 text-slate-400 hover:text-midnight"><ChevronUp size={15} /></button>
                        <button onClick={() => updateProfile((p) => ({ ...p, experiences: moveItem(p.experiences, idx, 1) }))} className="p-1 text-slate-400 hover:text-midnight"><ChevronDown size={15} /></button>
                        <button onClick={() => updateProfile((p) => ({ ...p, experiences: [...p.experiences, { ...exp, id: uid() }] }))} className="p-1 text-slate-400 hover:text-indigoBrand"><Copy size={14} /></button>
                        <button onClick={() => updateProfile((p) => ({ ...p, experiences: p.experiences.filter((x) => x.id !== exp.id) }))} className="p-1 text-rose-500"><Trash2 size={14} /></button>
                      </div>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-3">
                      <input className="input-field py-2 text-xs" placeholder="Job Title *" value={exp.jobTitle} onChange={(e) => updateProfile((p) => ({ ...p, experiences: p.experiences.map((x) => x.id === exp.id ? { ...x, jobTitle: e.target.value } : x) }))} />
                      <input className="input-field py-2 text-xs" placeholder="Company Name *" value={exp.companyName} onChange={(e) => updateProfile((p) => ({ ...p, experiences: p.experiences.map((x) => x.id === exp.id ? { ...x, companyName: e.target.value } : x) }))} />
                      <input className="input-field py-2 text-xs" placeholder="Location" value={exp.location || ''} onChange={(e) => updateProfile((p) => ({ ...p, experiences: p.experiences.map((x) => x.id === exp.id ? { ...x, location: e.target.value } : x) }))} />
                      <select className="input-field py-2 text-xs" value={exp.employmentType || ''} onChange={(e) => updateProfile((p) => ({ ...p, experiences: p.experiences.map((x) => x.id === exp.id ? { ...x, employmentType: e.target.value } : x) }))}>
                        <option value="">Employment Type</option>
                        {EMPLOYMENT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                      </select>
                      <select className="input-field py-2 text-xs" value={exp.startMonth || ''} onChange={(e) => updateProfile((p) => ({ ...p, experiences: p.experiences.map((x) => x.id === exp.id ? { ...x, startMonth: e.target.value } : x) }))}>
                        <option value="">Start Month</option>
                        {MONTHS.map((m) => <option key={m} value={m}>{m}</option>)}
                      </select>
                      <input className="input-field py-2 text-xs" placeholder="Start Year (e.g., 2022)" value={exp.startYear || ''} onChange={(e) => updateProfile((p) => ({ ...p, experiences: p.experiences.map((x) => x.id === exp.id ? { ...x, startYear: e.target.value } : x) }))} />
                      <select disabled={exp.currentlyWorking} className="input-field py-2 text-xs disabled:opacity-50" value={exp.endMonth || ''} onChange={(e) => updateProfile((p) => ({ ...p, experiences: p.experiences.map((x) => x.id === exp.id ? { ...x, endMonth: e.target.value } : x) }))}>
                        <option value="">End Month</option>
                        {MONTHS.map((m) => <option key={m} value={m}>{m}</option>)}
                      </select>
                      <input disabled={exp.currentlyWorking} className="input-field py-2 text-xs disabled:opacity-50" placeholder="End Year" value={exp.endYear || ''} onChange={(e) => updateProfile((p) => ({ ...p, experiences: p.experiences.map((x) => x.id === exp.id ? { ...x, endYear: e.target.value } : x) }))} />
                      <label className="flex items-center gap-2 text-xs">
                        <input type="checkbox" checked={!!exp.currentlyWorking} onChange={(e) => updateProfile((p) => ({ ...p, experiences: p.experiences.map((x) => x.id === exp.id ? { ...x, currentlyWorking: e.target.checked } : x) }))} />
                        Currently working here
                      </label>
                    </div>
                    <textarea rows={2} className="input-field py-2 text-xs" placeholder="Role summary / responsibilities…" value={exp.responsibilities || ''} onChange={(e) => updateProfile((p) => ({ ...p, experiences: p.experiences.map((x) => x.id === exp.id ? { ...x, responsibilities: e.target.value } : x) }))} />
                    <div>
                      <label className="text-[11px] font-semibold">Key Achievements (one bullet per line)</label>
                      <textarea rows={3} className="input-field mt-1 py-2 text-xs" placeholder="Reduced latency by 45%&#10;Led team of 6 engineers" value={(exp.achievements || []).join('\n')} onChange={(e) => updateProfile((p) => ({ ...p, experiences: p.experiences.map((x) => x.id === exp.id ? { ...x, achievements: e.target.value.split('\n') } : x) }))} />
                    </div>
                    <input className="input-field py-2 text-xs" placeholder="Technologies used (comma-separated)" value={(exp.technologiesUsed || []).join(', ')} onChange={(e) => updateProfile((p) => ({ ...p, experiences: p.experiences.map((x) => x.id === exp.id ? { ...x, technologiesUsed: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) } : x) }))} />
                  </div>
                ))}
              </div>
            )}

            {/* EDUCATION */}
            {activeTab === 'education' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-base text-midnight dark:text-white">Education</h3>
                  <button onClick={() => updateProfile((p) => ({ ...p, education: [...p.education, { id: uid(), institutionName: '', degree: '', relevantCoursework: [], achievements: [] }] }))} className="btn-primary py-2 text-xs"><Plus size={14} /> Add Education</button>
                </div>
                {profile.education.map((edu) => (
                  <div key={edu.id} className="rounded-2xl border border-slate-200 p-4 space-y-3 dark:border-white/10">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <input className="input-field py-2 text-xs" placeholder="Institution / University *" value={edu.institutionName} onChange={(e) => updateProfile((p) => ({ ...p, education: p.education.map((x) => x.id === edu.id ? { ...x, institutionName: e.target.value } : x) }))} />
                      <input className="input-field py-2 text-xs" placeholder="Degree (e.g., B.Tech, M.S.) *" value={edu.degree} onChange={(e) => updateProfile((p) => ({ ...p, education: p.education.map((x) => x.id === edu.id ? { ...x, degree: e.target.value } : x) }))} />
                      <input className="input-field py-2 text-xs" placeholder="Specialization / Major" value={edu.specialization || ''} onChange={(e) => updateProfile((p) => ({ ...p, education: p.education.map((x) => x.id === edu.id ? { ...x, specialization: e.target.value } : x) }))} />
                      <input className="input-field py-2 text-xs" placeholder="CGPA / Grade / %" value={edu.cgpa || ''} onChange={(e) => updateProfile((p) => ({ ...p, education: p.education.map((x) => x.id === edu.id ? { ...x, cgpa: e.target.value } : x) }))} />
                      <input className="input-field py-2 text-xs" placeholder="Start Year" value={edu.startDate || ''} onChange={(e) => updateProfile((p) => ({ ...p, education: p.education.map((x) => x.id === edu.id ? { ...x, startDate: e.target.value } : x) }))} />
                      <input className="input-field py-2 text-xs" placeholder="End Year / Expected" value={edu.endDate || ''} onChange={(e) => updateProfile((p) => ({ ...p, education: p.education.map((x) => x.id === edu.id ? { ...x, endDate: e.target.value } : x) }))} />
                    </div>
                    <div className="flex justify-end">
                      <button onClick={() => updateProfile((p) => ({ ...p, education: p.education.filter((x) => x.id !== edu.id) }))} className="text-xs font-semibold text-rose-500 inline-flex items-center gap-1"><Trash2 size={13} /> Remove</button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* SKILLS */}
            {activeTab === 'skills' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-base text-midnight dark:text-white">Skills & Competencies</h3>
                    <p className="text-xs text-slate-500">Group into categories and choose tags, bars, dots, or plain text in the Design Studio.</p>
                  </div>
                  <button onClick={() => updateProfile((p) => ({ ...p, skills: [...p.skills, { id: uid(), name: '', category: 'Technical Skills', proficiencyLevel: 'Advanced', proficiencyPercent: 85 }] }))} className="btn-primary py-2 text-xs"><Plus size={14} /> Add Skill</button>
                </div>
                <div className="space-y-2.5">
                  {profile.skills.map((s) => (
                    <div key={s.id} className="grid gap-2.5 rounded-xl bg-slate-50 p-3 sm:grid-cols-12 items-center dark:bg-slate-800/60">
                      <input className="sm:col-span-4 input-field py-1.5 text-xs" placeholder="Skill name" value={s.name} onChange={(e) => updateProfile((p) => ({ ...p, skills: p.skills.map((x) => x.id === s.id ? { ...x, name: e.target.value } : x) }))} />
                      <select className="sm:col-span-4 input-field py-1.5 text-xs" value={s.category} onChange={(e) => updateProfile((p) => ({ ...p, skills: p.skills.map((x) => x.id === s.id ? { ...x, category: e.target.value } : x) }))}>
                        {SKILL_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                      </select>
                      <select className="sm:col-span-3 input-field py-1.5 text-xs" value={s.proficiencyLevel || ''} onChange={(e) => updateProfile((p) => ({ ...p, skills: p.skills.map((x) => x.id === s.id ? { ...x, proficiencyLevel: e.target.value as any } : x) }))}>
                        <option value="">No Rating (Text)</option>
                        <option value="Beginner">Beginner</option>
                        <option value="Intermediate">Intermediate</option>
                        <option value="Advanced">Advanced</option>
                        <option value="Expert">Expert</option>
                        <option value="Master">Master</option>
                      </select>
                      <button onClick={() => updateProfile((p) => ({ ...p, skills: p.skills.filter((x) => x.id !== s.id) }))} className="sm:col-span-1 text-rose-500 flex justify-end"><Trash2 size={14} /></button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* PROJECTS */}
            {activeTab === 'projects' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-base text-midnight dark:text-white">Projects</h3>
                  <button onClick={() => updateProfile((p) => ({ ...p, projects: [...p.projects, { id: uid(), name: '', technologies: [], tools: [], responsibilities: [], achievements: [], screenshots: [], keyResults: [] }] }))} className="btn-primary py-2 text-xs"><Plus size={14} /> Add Project</button>
                </div>
                {profile.projects.map((pr) => (
                  <div key={pr.id} className="rounded-2xl border border-slate-200 p-4 space-y-3 dark:border-white/10">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <input className="input-field py-2 text-xs" placeholder="Project Name *" value={pr.name} onChange={(e) => updateProfile((p) => ({ ...p, projects: p.projects.map((x) => x.id === pr.id ? { ...x, name: e.target.value } : x) }))} />
                      <input className="input-field py-2 text-xs" placeholder="Your Role" value={pr.role || ''} onChange={(e) => updateProfile((p) => ({ ...p, projects: p.projects.map((x) => x.id === pr.id ? { ...x, role: e.target.value } : x) }))} />
                      <input className="input-field py-2 text-xs" placeholder="Live / Project URL" value={pr.projectUrl || ''} onChange={(e) => updateProfile((p) => ({ ...p, projects: p.projects.map((x) => x.id === pr.id ? { ...x, projectUrl: e.target.value } : x) }))} />
                      <input className="input-field py-2 text-xs" placeholder="GitHub URL" value={pr.githubUrl || ''} onChange={(e) => updateProfile((p) => ({ ...p, projects: p.projects.map((x) => x.id === pr.id ? { ...x, githubUrl: e.target.value } : x) }))} />
                    </div>
                    <textarea rows={2} className="input-field py-2 text-xs" placeholder="Description & impact…" value={pr.description || ''} onChange={(e) => updateProfile((p) => ({ ...p, projects: p.projects.map((x) => x.id === pr.id ? { ...x, description: e.target.value } : x) }))} />
                    <input className="input-field py-2 text-xs" placeholder="Technologies (comma-separated)" value={(pr.technologies || []).join(', ')} onChange={(e) => updateProfile((p) => ({ ...p, projects: p.projects.map((x) => x.id === pr.id ? { ...x, technologies: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) } : x) }))} />
                    <div className="flex justify-end"><button onClick={() => updateProfile((p) => ({ ...p, projects: p.projects.filter((x) => x.id !== pr.id) }))} className="text-xs font-semibold text-rose-500">Remove</button></div>
                  </div>
                ))}
              </div>
            )}

            {/* CERTIFICATIONS */}
            {activeTab === 'certifications' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-base text-midnight dark:text-white">Certifications</h3>
                  <button onClick={() => updateProfile((p) => ({ ...p, certifications: [...p.certifications, { id: uid(), name: '', issuingOrganization: '' }] }))} className="btn-primary py-2 text-xs"><Plus size={14} /> Add Certification</button>
                </div>
                {profile.certifications.map((c) => (
                  <div key={c.id} className="grid gap-3 rounded-xl bg-slate-50 p-3.5 sm:grid-cols-12 items-center dark:bg-slate-800/60">
                    <input className="sm:col-span-4 input-field py-1.5 text-xs" placeholder="Certification Name" value={c.name} onChange={(e) => updateProfile((p) => ({ ...p, certifications: p.certifications.map((x) => x.id === c.id ? { ...x, name: e.target.value } : x) }))} />
                    <input className="sm:col-span-4 input-field py-1.5 text-xs" placeholder="Issuing Organization" value={c.issuingOrganization} onChange={(e) => updateProfile((p) => ({ ...p, certifications: p.certifications.map((x) => x.id === c.id ? { ...x, issuingOrganization: e.target.value } : x) }))} />
                    <input className="sm:col-span-3 input-field py-1.5 text-xs" placeholder="Issue Year / Date" value={c.issueDate || ''} onChange={(e) => updateProfile((p) => ({ ...p, certifications: p.certifications.map((x) => x.id === c.id ? { ...x, issueDate: e.target.value } : x) }))} />
                    <button onClick={() => updateProfile((p) => ({ ...p, certifications: p.certifications.filter((x) => x.id !== c.id) }))} className="sm:col-span-1 text-rose-500 flex justify-end"><Trash2 size={14} /></button>
                  </div>
                ))}
              </div>
            )}

            {/* ACHIEVEMENTS */}
            {activeTab === 'achievements' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-base text-midnight dark:text-white">Achievements & Awards</h3>
                  <button onClick={() => updateProfile((p) => ({ ...p, achievements: [...p.achievements, { id: uid(), title: '' }] }))} className="btn-primary py-2 text-xs"><Plus size={14} /> Add Award</button>
                </div>
                {profile.achievements.map((a) => (
                  <div key={a.id} className="rounded-xl bg-slate-50 p-3.5 space-y-2.5 dark:bg-slate-800/60">
                    <div className="grid gap-2.5 sm:grid-cols-3">
                      <input className="input-field py-1.5 text-xs" placeholder="Award / Achievement Title" value={a.title} onChange={(e) => updateProfile((p) => ({ ...p, achievements: p.achievements.map((x) => x.id === a.id ? { ...x, title: e.target.value } : x) }))} />
                      <input className="input-field py-1.5 text-xs" placeholder="Issuing Organization" value={a.issuingOrganization || ''} onChange={(e) => updateProfile((p) => ({ ...p, achievements: p.achievements.map((x) => x.id === a.id ? { ...x, issuingOrganization: e.target.value } : x) }))} />
                      <input className="input-field py-1.5 text-xs" placeholder="Date / Year" value={a.date || ''} onChange={(e) => updateProfile((p) => ({ ...p, achievements: p.achievements.map((x) => x.id === a.id ? { ...x, date: e.target.value } : x) }))} />
                    </div>
                    <textarea rows={2} className="input-field py-1.5 text-xs" placeholder="Brief description…" value={a.description || ''} onChange={(e) => updateProfile((p) => ({ ...p, achievements: p.achievements.map((x) => x.id === a.id ? { ...x, description: e.target.value } : x) }))} />
                    <div className="flex justify-end"><button onClick={() => updateProfile((p) => ({ ...p, achievements: p.achievements.filter((x) => x.id !== a.id) }))} className="text-xs font-semibold text-rose-500">Remove</button></div>
                  </div>
                ))}
              </div>
            )}

            {/* LANGUAGES */}
            {activeTab === 'languages' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-base text-midnight dark:text-white">Languages</h3>
                  <button onClick={() => updateProfile((p) => ({ ...p, languages: [...p.languages, { id: uid(), language: '', overallProficiency: 'Fluent' }] }))} className="btn-primary py-2 text-xs"><Plus size={14} /> Add Language</button>
                </div>
                {profile.languages.map((l) => (
                  <div key={l.id} className="grid gap-3 rounded-xl bg-slate-50 p-3 sm:grid-cols-12 items-center dark:bg-slate-800/60">
                    <input className="sm:col-span-5 input-field py-1.5 text-xs" placeholder="Language" value={l.language} onChange={(e) => updateProfile((p) => ({ ...p, languages: p.languages.map((x) => x.id === l.id ? { ...x, language: e.target.value } : x) }))} />
                    <select className="sm:col-span-4 input-field py-1.5 text-xs" value={l.overallProficiency || ''} onChange={(e) => updateProfile((p) => ({ ...p, languages: p.languages.map((x) => x.id === l.id ? { ...x, overallProficiency: e.target.value } : x) }))}>
                      <option value="Native">Native</option><option value="Fluent">Fluent</option><option value="Professional">Professional</option><option value="Conversational">Conversational</option><option value="Basic">Basic</option>
                    </select>
                    <label className="sm:col-span-2 flex items-center gap-1.5 text-xs">
                      <input type="checkbox" checked={!!l.native} onChange={(e) => updateProfile((p) => ({ ...p, languages: p.languages.map((x) => x.id === l.id ? { ...x, native: e.target.checked } : x) }))} /> Native
                    </label>
                    <button onClick={() => updateProfile((p) => ({ ...p, languages: p.languages.filter((x) => x.id !== l.id) }))} className="sm:col-span-1 text-rose-500 flex justify-end"><Trash2 size={14} /></button>
                  </div>
                ))}
              </div>
            )}

            {/* 24 ADDITIONAL SECTIONS */}
            {activeTab === 'additional' && (
              <AdditionalSectionsEditor
                data={profile.additionalSections || {}}
                onChange={(additionalSections) => updateProfile((p) => ({ ...p, additionalSections }))}
              />
            )}

            {/* CUSTOM SECTIONS */}
            {activeTab === 'custom' && (
              <CustomSectionsEditor
                sections={profile.customSections || []}
                onChange={(customSections) => updateProfile((p) => ({ ...p, customSections }))}
              />
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
};
