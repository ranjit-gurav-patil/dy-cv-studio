import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Undo2,
  Redo2,
  Download,
  FileText,
  Printer,
  ZoomIn,
  ZoomOut,
  Bot,
  Sparkles,
  CheckCircle2,
  LayoutGrid,
  Copy,
  History,
  X,
} from 'lucide-react';
import { ResumeDocumentRenderer } from '@/templates/ResumeDocumentRenderer';
import { DesignStudioPanel } from '@/features/design/DesignStudioPanel';
import { getTemplateById, TEMPLATE_CATALOG } from '@/templates/templateCatalog';
import { collectFontLinks } from '@/hooks/useGoogleFonts';
import { api, extractErrorMessage } from '@/services/api';
import { toast } from '@/store/useToastStore';
import type { ResumeDesignConfig, UserProfileData } from '@shared/types';
import { createEmptyProfile } from '@/utils/sampleProfile';

export const ResumeEditorPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [title, setTitle] = useState('Untitled CV');
  const [templateId, setTemplateId] = useState('modern-01');
  const [content, setContent] = useState<UserProfileData>(createEmptyProfile());
  const [design, setDesign] = useState<ResumeDesignConfig>(getTemplateById('modern-01').defaultDesign);
  const [loading, setLoading] = useState(true);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'dirty'>('saved');

  // Undo / Redo history
  const [history, setHistory] = useState<{ content: UserProfileData; design: ResumeDesignConfig }[]>([]);
  const [histIdx, setHistIdx] = useState(-1);

  const [leftTab, setLeftTab] = useState<'personal' | 'summary' | 'experience' | 'education' | 'skills' | 'projects' | 'ai'>('personal');
  const [zoom, setZoom] = useState(0.78);
  const [showTemplateSwitcher, setShowTemplateSwitcher] = useState(false);
  const [exporting, setExporting] = useState<'pdf' | 'docx' | null>(null);
  const [aiResult, setAiResult] = useState<{ summary?: string; atsScore?: number; issues?: any[] } | null>(null);
  const [aiBusy, setAiBusy] = useState(false);

  const saveTimer = useRef<any>(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    api
      .get(`/resumes/${id}`)
      .then((res) => {
        const r = res.data.data.resume;
        const tpl = getTemplateById(r.templateId);
        const loadedContent: UserProfileData = {
          ...createEmptyProfile(),
          ...(r.content || {}),
          personalInfo: { otherSocials: [], hiddenFields: [], ...(r.content?.personalInfo || {}) },
          summary: { id: 'default', label: 'Primary Summary', keyStrengths: [], ...(r.content?.summary || {}) },
        };
        const loadedDesign: ResumeDesignConfig =
          r.design && r.design.typography ? r.design : tpl.defaultDesign;
        setTitle(r.title || 'Untitled CV');
        setTemplateId(tpl.id);
        setContent(loadedContent);
        setDesign(loadedDesign);
        setHistory([{ content: loadedContent, design: loadedDesign }]);
        setHistIdx(0);
      })
      .catch((err) => {
        toast.error(extractErrorMessage(err, 'Resume not found.'));
        navigate('/dashboard');
      })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const scheduleSave = useCallback(
    (nextTitle: string, nextTpl: string, nextContent: UserProfileData, nextDesign: ResumeDesignConfig) => {
      if (!id) return;
      setSaveStatus('dirty');
      if (saveTimer.current) clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(async () => {
        setSaveStatus('saving');
        try {
          await api.put(`/resumes/${id}`, {
            title: nextTitle,
            templateId: nextTpl,
            content: nextContent,
            design: nextDesign,
          });
          setSaveStatus('saved');
        } catch {
          toast.error('Autosave failed — check connection.');
        }
      }, 900);
    },
    [id]
  );

  const pushState = (nextContent: UserProfileData, nextDesign: ResumeDesignConfig, nextTpl = templateId, nextTitle = title) => {
    setContent(nextContent);
    setDesign(nextDesign);
    setTemplateId(nextTpl);
    setTitle(nextTitle);
    const trimmed = history.slice(0, histIdx + 1);
    trimmed.push({ content: nextContent, design: nextDesign });
    if (trimmed.length > 30) trimmed.shift();
    setHistory(trimmed);
    setHistIdx(trimmed.length - 1);
    scheduleSave(nextTitle, nextTpl, nextContent, nextDesign);
  };

  const undo = () => {
    if (histIdx <= 0) return;
    const prev = history[histIdx - 1];
    setHistIdx(histIdx - 1);
    setContent(prev.content);
    setDesign(prev.design);
    scheduleSave(title, templateId, prev.content, prev.design);
  };

  const redo = () => {
    if (histIdx >= history.length - 1) return;
    const next = history[histIdx + 1];
    setHistIdx(histIdx + 1);
    setContent(next.content);
    setDesign(next.design);
    scheduleSave(title, templateId, next.content, next.design);
  };

  const switchTemplate = (tplId: string) => {
    const tpl = getTemplateById(tplId);
    // Preserve user content completely!
    pushState(content, tpl.defaultDesign, tpl.id);
    setShowTemplateSwitcher(false);
    toast.success(`Switched to ${tpl.name} — all content preserved!`);
  };

  const handleSaveSnapshot = async () => {
    if (!id) return;
    const label = window.prompt('Version snapshot label:', `Draft ${new Date().toLocaleDateString()}`);
    if (!label) return;
    try {
      await api.post(`/resumes/${id}/version`, { label });
      toast.success('Version snapshot saved!');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const handleDuplicate = async () => {
    if (!id) return;
    try {
      const res = await api.post(`/resumes/${id}/duplicate`);
      toast.success('Duplicated! Opening copy…');
      navigate(`/editor/${res.data.data.resume._id}`);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const handleExportPdf = async () => {
    const el = document.getElementById('live-cv-export-root');
    if (!el) return;
    setExporting('pdf');
    try {
      const fontLinks = collectFontLinks([
        design.typography.name.fontFamily,
        design.typography.heading.fontFamily,
        design.typography.subheading.fontFamily,
        design.typography.sectionHeading.fontFamily,
        design.typography.jobTitle.fontFamily,
        design.typography.companyName.fontFamily,
        design.typography.body.fontFamily,
        design.typography.date.fontFamily,
      ]);

      // Grab active stylesheet rules so Tailwind utility classes render identically inside Puppeteer
      const cssParts: string[] = [];
      for (const sheet of Array.from(document.styleSheets)) {
        try {
          for (const rule of Array.from(sheet.cssRules || [])) {
            cssParts.push(rule.cssText);
          }
        } catch {
          // ignore cross-origin fonts CSS
        }
      }

      const res = await api.post(
        '/export/pdf',
        {
          resumeId: id,
          html: el.outerHTML,
          css: cssParts.join('\n'),
          fontLinks,
          paperSize: design.layout.paperSize,
          orientation: design.layout.orientation || 'portrait',
          title,
        },
        { responseType: 'blob' }
      );

      const url = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'resume'}.pdf`;
      a.click();
      toast.success('High-resolution PDF downloaded!');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'PDF export failed. Try Print as PDF as fallback.'));
    } finally {
      setExporting(null);
    }
  };

  const handleExportDocx = async () => {
    setExporting('docx');
    try {
      const res = await api.post('/export/docx', { resumeId: id }, { responseType: 'blob' });
      const url = URL.createObjectURL(new Blob([res.data], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'resume'}.docx`;
      a.click();
      toast.success('Editable DOCX downloaded!');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setExporting(null);
    }
  };

  const runAiImproveSummary = async () => {
    setAiBusy(true);
    try {
      const res = await api.post('/ai/improve-summary', {
        summary: content.summary.detailedSummary || content.summary.shortSummary || '',
        targetRole: content.personalInfo.professionalTitle,
        topSkills: content.skills.slice(0, 6).map((s) => s.name),
      });
      setAiResult((prev) => ({ ...prev, summary: res.data.data.improved }));
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setAiBusy(false);
    }
  };

  const runAiAnalyze = async () => {
    setAiBusy(true);
    try {
      const res = await api.post('/ai/analyze-resume', { content });
      setAiResult((prev) => ({ ...prev, atsScore: res.data.data.atsScore, issues: res.data.data.issues }));
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setAiBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 dark:bg-[#0B0F1A]">
        <div className="text-sm font-medium text-slate-500">Opening Live CV Editor…</div>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-slate-100 dark:bg-[#0B0F1A]">
      {/* Top Toolbar */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-3 sm:px-4 dark:border-white/10 dark:bg-[#111827]">
        <div className="flex items-center gap-2.5 min-w-0">
          <Link to="/dashboard" className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800" title="Back to Dashboard">
            <ArrowLeft size={18} />
          </Link>
          <input
            className="max-w-[180px] sm:max-w-[260px] bg-transparent text-sm font-bold text-midnight focus:outline-none focus:ring-2 focus:ring-indigoBrand/30 rounded px-1.5 py-1 truncate dark:text-white"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              scheduleSave(e.target.value, templateId, content, design);
            }}
          />
          <span className="hidden md:inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-semibold text-slate-500 dark:bg-slate-800">
            {saveStatus === 'saving' ? 'Saving…' : saveStatus === 'dirty' ? 'Unsaved…' : <><CheckCircle2 size={11} className="text-emerald-500" /> Saved</>}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button onClick={undo} disabled={histIdx <= 0} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-35 dark:hover:bg-slate-800" title="Undo"><Undo2 size={15} /></button>
          <button onClick={redo} disabled={histIdx >= history.length - 1} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-35 dark:hover:bg-slate-800" title="Redo"><Redo2 size={15} /></button>
          <button onClick={() => setShowTemplateSwitcher(true)} className="hidden sm:inline-flex btn-secondary py-1.5 px-3 text-xs"><LayoutGrid size={13} /> Templates</button>
          <button onClick={handleSaveSnapshot} className="hidden lg:inline-flex rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800" title="Save Version Snapshot"><History size={15} /></button>
          <button onClick={handleDuplicate} className="hidden lg:inline-flex rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800" title="Duplicate CV"><Copy size={15} /></button>
          <button onClick={() => window.print()} className="hidden md:inline-flex rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800" title="Print"><Printer size={15} /></button>
          <button onClick={handleExportDocx} disabled={exporting !== null} className="hidden sm:inline-flex btn-secondary py-1.5 px-3 text-xs">
            <FileText size={13} /> {exporting === 'docx' ? '…' : 'DOCX'}
          </button>
          <button onClick={handleExportPdf} disabled={exporting !== null} className="btn-primary py-1.5 px-3.5 text-xs">
            <Download size={13} /> {exporting === 'pdf' ? 'Exporting…' : 'PDF'}
          </button>
        </div>
      </header>

      {/* 3-Panel Studio */}
      <div className="flex flex-1 overflow-hidden">
        {/* LEFT PANEL — Content Editing */}
        <aside className="hidden md:flex w-80 lg:w-[340px] shrink-0 flex-col border-r border-slate-200 bg-white dark:border-white/10 dark:bg-[#111827]">
          <div className="flex overflow-x-auto border-b border-slate-200 px-2 pt-2 gap-1 dark:border-white/10">
            {[
              { k: 'personal', l: 'Info' },
              { k: 'summary', l: 'Summary' },
              { k: 'experience', l: 'Work' },
              { k: 'education', l: 'Edu' },
              { k: 'skills', l: 'Skills' },
              { k: 'projects', l: 'Projects' },
              { k: 'ai', l: 'AI' },
            ].map((tab) => (
              <button
                key={tab.k}
                onClick={() => setLeftTab(tab.k as any)}
                className={`shrink-0 rounded-t-lg px-2.5 py-2 text-[11px] font-bold transition ${
                  leftTab === tab.k
                    ? 'bg-lavenderSoft text-indigoBrand dark:bg-indigoBrand/20 dark:text-violetElectric'
                    : 'text-slate-500 hover:text-midnight dark:hover:text-white'
                }`}
              >
                {tab.l}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 text-xs">
            {leftTab === 'personal' && (
              <div className="space-y-2.5">
                <p className="text-[11px] text-slate-400">Edits here apply to this CV only. Update all 24+ extra sections in <Link to="/profile" className="text-indigoBrand font-semibold underline">Master Profile</Link>.</p>
                <div className="grid grid-cols-2 gap-2">
                  <input className="input-field py-1.5 text-xs" placeholder="First Name" value={content.personalInfo.firstName || ''} onChange={(e) => pushState({ ...content, personalInfo: { ...content.personalInfo, firstName: e.target.value } }, design)} />
                  <input className="input-field py-1.5 text-xs" placeholder="Last Name" value={content.personalInfo.lastName || ''} onChange={(e) => pushState({ ...content, personalInfo: { ...content.personalInfo, lastName: e.target.value } }, design)} />
                </div>
                <input className="input-field py-1.5 text-xs" placeholder="Professional Title" value={content.personalInfo.professionalTitle || ''} onChange={(e) => pushState({ ...content, personalInfo: { ...content.personalInfo, professionalTitle: e.target.value } }, design)} />
                <input className="input-field py-1.5 text-xs" placeholder="Email" value={content.personalInfo.email || ''} onChange={(e) => pushState({ ...content, personalInfo: { ...content.personalInfo, email: e.target.value } }, design)} />
                <input className="input-field py-1.5 text-xs" placeholder="Mobile" value={content.personalInfo.mobile || ''} onChange={(e) => pushState({ ...content, personalInfo: { ...content.personalInfo, mobile: e.target.value } }, design)} />
                <div className="grid grid-cols-2 gap-2">
                  <input className="input-field py-1.5 text-xs" placeholder="City" value={content.personalInfo.city || ''} onChange={(e) => pushState({ ...content, personalInfo: { ...content.personalInfo, city: e.target.value } }, design)} />
                  <input className="input-field py-1.5 text-xs" placeholder="Country" value={content.personalInfo.country || ''} onChange={(e) => pushState({ ...content, personalInfo: { ...content.personalInfo, country: e.target.value } }, design)} />
                </div>
                <input className="input-field py-1.5 text-xs" placeholder="LinkedIn URL" value={content.personalInfo.linkedinUrl || ''} onChange={(e) => pushState({ ...content, personalInfo: { ...content.personalInfo, linkedinUrl: e.target.value } }, design)} />
                <input className="input-field py-1.5 text-xs" placeholder="GitHub URL" value={content.personalInfo.githubUrl || ''} onChange={(e) => pushState({ ...content, personalInfo: { ...content.personalInfo, githubUrl: e.target.value } }, design)} />
                <input className="input-field py-1.5 text-xs" placeholder="Portfolio URL" value={content.personalInfo.portfolioUrl || ''} onChange={(e) => pushState({ ...content, personalInfo: { ...content.personalInfo, portfolioUrl: e.target.value } }, design)} />
              </div>
            )}

            {leftTab === 'summary' && (
              <div className="space-y-3">
                <textarea rows={7} className="input-field text-xs" placeholder="Professional summary…" value={content.summary.detailedSummary || ''} onChange={(e) => pushState({ ...content, summary: { ...content.summary, detailedSummary: e.target.value } }, design)} />
                <button onClick={() => setLeftTab('ai')} className="btn-secondary w-full py-2 text-xs text-indigoBrand">
                  <Sparkles size={13} /> Polish with AI Assistant
                </button>
              </div>
            )}

            {leftTab === 'experience' && (
              <div className="space-y-3">
                {content.experiences.map((exp, idx) => (
                  <div key={exp.id} className="rounded-xl border border-slate-200 p-2.5 space-y-2 dark:border-slate-700">
                    <div className="font-bold text-[11px] text-indigoBrand">Role {idx + 1}</div>
                    <input className="input-field py-1 text-xs" placeholder="Job Title" value={exp.jobTitle} onChange={(e) => pushState({ ...content, experiences: content.experiences.map((x) => x.id === exp.id ? { ...x, jobTitle: e.target.value } : x) }, design)} />
                    <input className="input-field py-1 text-xs" placeholder="Company" value={exp.companyName} onChange={(e) => pushState({ ...content, experiences: content.experiences.map((x) => x.id === exp.id ? { ...x, companyName: e.target.value } : x) }, design)} />
                    <textarea rows={3} className="input-field py-1 text-xs" placeholder="Achievements (one per line)" value={(exp.achievements || []).join('\n')} onChange={(e) => pushState({ ...content, experiences: content.experiences.map((x) => x.id === exp.id ? { ...x, achievements: e.target.value.split('\n') } : x) }, design)} />
                  </div>
                ))}
                <Link to="/profile?tab=experience" className="btn-secondary w-full py-2 text-xs">Manage Full Experience</Link>
              </div>
            )}

            {leftTab === 'education' && (
              <div className="space-y-3">
                {content.education.map((edu) => (
                  <div key={edu.id} className="rounded-xl border border-slate-200 p-2.5 space-y-2 dark:border-slate-700">
                    <input className="input-field py-1 text-xs" placeholder="Degree" value={edu.degree} onChange={(e) => pushState({ ...content, education: content.education.map((x) => x.id === edu.id ? { ...x, degree: e.target.value } : x) }, design)} />
                    <input className="input-field py-1 text-xs" placeholder="Institution" value={edu.institutionName} onChange={(e) => pushState({ ...content, education: content.education.map((x) => x.id === edu.id ? { ...x, institutionName: e.target.value } : x) }, design)} />
                  </div>
                ))}
                <Link to="/profile?tab=education" className="btn-secondary w-full py-2 text-xs">Manage Full Education</Link>
              </div>
            )}

            {leftTab === 'skills' && (
              <div className="space-y-2">
                {content.skills.map((s) => (
                  <input key={s.id} className="input-field py-1.5 text-xs" value={s.name} onChange={(e) => pushState({ ...content, skills: content.skills.map((x) => x.id === s.id ? { ...x, name: e.target.value } : x) }, design)} />
                ))}
                <Link to="/profile?tab=skills" className="btn-secondary w-full py-2 text-xs">Manage All Skills</Link>
              </div>
            )}

            {leftTab === 'projects' && (
              <div className="space-y-3">
                {content.projects.map((p) => (
                  <div key={p.id} className="rounded-xl border border-slate-200 p-2.5 space-y-2 dark:border-slate-700">
                    <input className="input-field py-1 text-xs" placeholder="Project Name" value={p.name} onChange={(e) => pushState({ ...content, projects: content.projects.map((x) => x.id === p.id ? { ...x, name: e.target.value } : x) }, design)} />
                    <textarea rows={2} className="input-field py-1 text-xs" placeholder="Description" value={p.description || ''} onChange={(e) => pushState({ ...content, projects: content.projects.map((x) => x.id === p.id ? { ...x, description: e.target.value } : x) }, design)} />
                  </div>
                ))}
                <Link to="/profile?tab=projects" className="btn-secondary w-full py-2 text-xs">Manage Projects</Link>
              </div>
            )}

            {leftTab === 'ai' && (
              <div className="space-y-4">
                <div className="rounded-xl bg-lavenderSoft/70 p-3 text-[11px] text-indigoBrand dark:bg-indigoBrand/15 dark:text-violetElectric">
                  <Bot size={15} className="mb-1" />
                  <strong>Ethical AI Mode:</strong> Suggestions never invent employment, qualifications, or numbers. Review before applying.
                </div>
                <button onClick={runAiImproveSummary} disabled={aiBusy} className="btn-primary w-full py-2 text-xs">
                  {aiBusy ? 'Analyzing…' : 'Polish Professional Summary'}
                </button>
                <button onClick={runAiAnalyze} disabled={aiBusy} className="btn-secondary w-full py-2 text-xs">
                  Run ATS & Quality Check
                </button>

                {aiResult?.summary && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 space-y-2 dark:border-emerald-800 dark:bg-emerald-950/40">
                    <p className="font-bold text-[11px] text-emerald-700 dark:text-emerald-300">Suggested Summary</p>
                    <p className="text-[11px] leading-relaxed text-slate-700 dark:text-slate-200">{aiResult.summary}</p>
                    <button
                      onClick={() => {
                        pushState({ ...content, summary: { ...content.summary, detailedSummary: aiResult.summary } }, design);
                        toast.success('Summary applied!');
                      }}
                      className="btn-primary py-1.5 px-3 text-[11px]"
                    >
                      Approve & Apply
                    </button>
                  </div>
                )}

                {aiResult?.atsScore !== undefined && (
                  <div className="rounded-xl border border-slate-200 p-3 space-y-2 dark:border-slate-700">
                    <div className="flex items-center justify-between">
                      <span className="font-bold">ATS Readiness Score</span>
                      <span className="font-display text-lg font-extrabold text-indigoBrand">{aiResult.atsScore}%</span>
                    </div>
                    <ul className="space-y-1.5">
                      {(aiResult.issues || []).map((iss, idx) => (
                        <li key={idx} className="text-[11px] text-slate-600 dark:text-slate-300">• <strong>{iss.area}:</strong> {iss.message}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </aside>

        {/* CENTER PANEL — Live Document Canvas */}
        <main className="relative flex-1 overflow-auto bg-slate-200/75 p-4 sm:p-8 flex flex-col items-center dark:bg-[#080B14]">
          <div className="mb-4 flex items-center gap-2 rounded-full border border-slate-200 bg-white/95 px-3 py-1.5 shadow-sm backdrop-blur dark:border-white/10 dark:bg-slate-900/95">
            <button onClick={() => setZoom((z) => Math.max(0.4, +(z - 0.1).toFixed(2)))} className="p-1 text-slate-500 hover:text-indigoBrand"><ZoomOut size={14} /></button>
            <span className="text-[11px] font-bold w-11 text-center">{Math.round(zoom * 100)}%</span>
            <button onClick={() => setZoom((z) => Math.min(1.3, +(z + 0.1).toFixed(2)))} className="p-1 text-slate-500 hover:text-indigoBrand"><ZoomIn size={14} /></button>
            <span className="h-4 w-px bg-slate-200 dark:bg-slate-700 mx-1" />
            <span className="text-[10px] font-semibold text-slate-500">{getTemplateById(templateId).name}</span>
          </div>

          <div
            className="cv-print-area shadow-paper transition-transform duration-150 origin-top rounded-sm"
            style={{
              transform: `scale(${zoom})`,
              marginBottom: `${Math.max(0, (zoom - 0.5) * 320)}px`,
            }}
          >
            <ResumeDocumentRenderer
              documentId="live-cv-export-root"
              content={content}
              design={design}
              showPageGuides
            />
          </div>
        </main>

        {/* RIGHT PANEL — Design Studio */}
        <aside className="hidden xl:flex w-80 shrink-0 flex-col border-l border-slate-200 dark:border-white/10">
          <DesignStudioPanel
            design={design}
            onChange={(nextDesign) => pushState(content, nextDesign)}
            onResetDefault={() => {
              const tpl = getTemplateById(templateId);
              pushState(content, tpl.defaultDesign);
              toast.info('Reset to template defaults.');
            }}
          />
        </aside>
      </div>

      {/* Template Switcher Modal */}
      {showTemplateSwitcher && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="flex flex-col max-h-[85vh] w-full max-w-4xl rounded-3xl bg-white shadow-2xl overflow-hidden dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-white/10">
              <div>
                <h2 className="font-display text-lg font-extrabold text-midnight dark:text-white">Switch Template (All 100 Designs)</h2>
                <p className="text-xs text-slate-500">Your content is 100% preserved when switching.</p>
              </div>
              <button onClick={() => setShowTemplateSwitcher(false)} className="rounded-lg p-1.5 text-slate-500"><X size={18} /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 grid gap-3 sm:grid-cols-2 md:grid-cols-3">
              {TEMPLATE_CATALOG.map((t) => (
                <button
                  key={t.id}
                  onClick={() => switchTemplate(t.id)}
                  className={`rounded-xl border p-3 text-left transition hover:border-indigoBrand ${
                    templateId === t.id ? 'border-indigoBrand bg-lavenderSoft/50 dark:bg-indigoBrand/15' : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-midnight dark:text-white">{t.name}</span>
                    <span className="h-3.5 w-3.5 rounded-full" style={{ backgroundColor: t.defaultDesign.colors.primary }} />
                  </div>
                  <div className="text-[10px] text-slate-500 mt-0.5">{t.categoryLabel} • {t.defaultDesign.layout.columns} col</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
