import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Target, CheckCircle2, AlertTriangle, Sparkles, ArrowRight } from 'lucide-react';
import { AppLayout } from '@/layouts/AppLayout';
import { api, extractErrorMessage } from '@/services/api';
import { toast } from '@/store/useToastStore';
import type { JobMatchResult } from '@shared/types';
import { getTemplateById } from '@/templates/templateCatalog';

export const JobMatcherPage: React.FC = () => {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [description, setDescription] = useState('');
  const [result, setResult] = useState<JobMatchResult | null>(null);
  const [busy, setBusy] = useState(false);

  const handleMatch = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await api.post('/ai/job-match', { title, company, description });
      setResult(res.data.data);
      toast.success('Job description analyzed against your verified profile!');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const createTailoredCv = async () => {
    if (!result) return;
    try {
      const pRes = await api.get('/profile');
      const profile = pRes.data.data.profile;
      const tpl = getTemplateById('international-01');
      const tailoredContent = {
        ...profile,
        summary: { ...(profile.summary || {}), detailedSummary: result.recommendedSummary },
      };
      const res = await api.post('/resumes', {
        title: `${title || 'Tailored'} — ${company || 'Application'}`,
        targetRole: title,
        targetCompany: company,
        templateId: tpl.id,
        design: tpl.defaultDesign,
        content: tailoredContent,
      });
      toast.success('Tailored ATS CV created using only verified info!');
      navigate(`/editor/${res.data.data.resume._id}`);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  return (
    <AppLayout>
      <div className="space-y-6 max-w-5xl">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-lavenderSoft px-3 py-1 text-[11px] font-bold text-indigoBrand dark:bg-indigoBrand/20 dark:text-violetElectric">
            <Target size={13} /> Transparent Matching Engine
          </span>
          <h1 className="mt-2 font-display text-2xl font-extrabold text-midnight dark:text-white">
            Job Description Matcher
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Paste any job description to identify matched skills, keyword gaps, and generate a tailored CV using strictly verified facts from your master profile.
          </p>
        </div>

        <form onSubmit={handleMatch} className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-card space-y-4 dark:border-white/10 dark:bg-slate-900">
          <div className="grid gap-3 sm:grid-cols-2">
            <input className="input-field text-xs" placeholder="Target Job Title (e.g., Product Designer)" value={title} onChange={(e) => setTitle(e.target.value)} />
            <input className="input-field text-xs" placeholder="Company Name (optional)" value={company} onChange={(e) => setCompany(e.target.value)} />
          </div>
          <textarea
            rows={7}
            required
            className="input-field text-xs"
            placeholder="Paste the complete job description requirements and responsibilities here…"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <button type="submit" disabled={busy} className="btn-primary py-2.5 text-xs">
            <Sparkles size={14} /> {busy ? 'Analyzing Match…' : 'Analyze Match Score'}
          </button>
        </form>

        {result && (
          <div className="space-y-5">
            <div className="rounded-3xl bg-midnight-gradient p-6 text-white mesh-dark flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-violetElectric uppercase tracking-wider">Verified Match Score</p>
                <div className="mt-1 font-display text-5xl font-extrabold">{result.score}%</div>
                <p className="mt-2 text-xs text-slate-300 max-w-lg">{result.explanations[0]}</p>
              </div>
              <button onClick={createTailoredCv} className="btn-primary shrink-0">
                Create Tailored CV <ArrowRight size={15} />
              </button>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-emerald-200 bg-white p-5 dark:border-emerald-900 dark:bg-slate-900">
                <h3 className="flex items-center gap-2 font-bold text-sm text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 size={16} /> Matched Keywords ({result.matchedSkills.length})
                </h3>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {result.matchedSkills.map((k) => (
                    <span key={k} className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">{k}</span>
                  ))}
                  {result.matchedSkills.length === 0 && <span className="text-xs text-slate-400">No direct keyword overlap detected yet.</span>}
                </div>
              </div>

              <div className="rounded-2xl border border-amber-200 bg-white p-5 dark:border-amber-900 dark:bg-slate-900">
                <h3 className="flex items-center gap-2 font-bold text-sm text-amber-700 dark:text-amber-400">
                  <AlertTriangle size={16} /> Missing Keywords ({result.missingSkills.length})
                </h3>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {result.missingSkills.map((k) => (
                    <span key={k} className="rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-700 dark:bg-amber-900/40 dark:text-amber-300">{k}</span>
                  ))}
                </div>
                <p className="mt-3 text-[11px] text-slate-500">Only add missing keywords to your profile if you genuinely have experience with them.</p>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-slate-900">
              <h3 className="font-bold text-sm text-midnight dark:text-white">Recommended Tailored Summary Draft</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{result.recommendedSummary}</p>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
};
