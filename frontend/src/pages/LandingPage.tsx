import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Palette,
  Type,
  FileDown,
  ShieldCheck,
  Bot,
  Target,
  Layers,
  ChevronDown,
  Zap,
  Globe,
  Sliders,
} from 'lucide-react';
import { MarketingLayout } from '@/layouts/MarketingLayout';
import { TemplateThumbnail } from '@/components/common/TemplateThumbnail';
import { ResumeDocumentRenderer } from '@/templates/ResumeDocumentRenderer';
import { TEMPLATE_CATALOG } from '@/templates/templateCatalog';
import { COLOR_PALETTES, TEMPLATE_CATEGORIES } from '@shared/constants';
import { SAMPLE_PREVIEW_PROFILE } from '@/utils/sampleProfile';

const FAQS = [
  {
    q: 'Is Dysonway CV Studio really free for registered users?',
    a: 'Yes! Creating your master profile, customizing any of the 100+ templates, running job-match checks, and downloading watermark-free PDF and DOCX resumes are completely free.',
  },
  {
    q: 'Will my CV pass Applicant Tracking Systems (ATS)?',
    a: 'Every template includes an ATS compatibility badge. Our International & ATS-Friendly, Classic Professional, and Minimalist categories use linear, parser-verified typography and semantic headings.',
  },
  {
    q: 'Can I switch templates without losing my information?',
    a: 'Absolutely. Your master professional profile is stored separately from individual resumes, and switching between all 100+ templates preserves every entry, bullet, and custom field instantaneously.',
  },
  {
    q: 'Does the AI Assistant ever invent experience or achievements?',
    a: 'Never. Our AI & deterministic career engine only refines wording, extracts keywords from text you provide, and highlights gaps transparently. Every suggested change requires your explicit approval.',
  },
  {
    q: 'Are Google Fonts and custom colors preserved in exported PDFs?',
    a: 'Yes. PDF exports run through our headless Chromium (Puppeteer) rendering engine using the exact same HTML, styles, and dynamically embedded Google Fonts as your live preview.',
  },
];

export const LandingPage: React.FC = () => {
  const [heroPaletteIdx, setHeroPaletteIdx] = useState(0);
  const [activeCat, setActiveCat] = useState<string>('all');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const heroTemplate = TEMPLATE_CATALOG.find((t) => t.id === 'modern-01') || TEMPLATE_CATALOG[0];
  const heroDesign = useMemo(() => {
    const pal = COLOR_PALETTES[heroPaletteIdx] || COLOR_PALETTES[0];
    return {
      ...heroTemplate.defaultDesign,
      colors: {
        ...heroTemplate.defaultDesign.colors,
        primary: pal.primary,
        accent: pal.accent,
        link: pal.primary,
        icon: pal.primary,
        headerBackground: pal.headerBackground,
        sidebarBackground: pal.sidebarBackground,
      },
    };
  }, [heroTemplate, heroPaletteIdx]);

  const showcaseTemplates = useMemo(() => {
    if (activeCat === 'all') return TEMPLATE_CATALOG.filter((t) => t.featured).slice(0, 8);
    return TEMPLATE_CATALOG.filter((t) => t.category === activeCat).slice(0, 8);
  }, [activeCat]);

  return (
    <MarketingLayout>
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden mesh-bg pt-14 pb-20 lg:pt-20 lg:pb-28">
        <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-96 w-[760px] rounded-full bg-indigoBrand/15 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-6"
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-indigoBrand/20 bg-lavenderSoft/80 px-3.5 py-1.5 text-xs font-semibold text-indigoBrand dark:border-indigoBrand/30 dark:bg-indigoBrand/15 dark:text-violetElectric">
                <Sparkles size={13} /> 100+ Templates • Free Forever • AI-Powered
              </span>

              <h1 className="mt-6 font-display text-4xl font-extrabold tracking-tight text-midnight sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08] dark:text-white">
                Your Next Opportunity Starts With a{' '}
                <span className="bg-brand-gradient bg-clip-text text-transparent">Better CV.</span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
                Create a professional resume that reflects your experience, personality and ambitions. Choose from 100+ stunning templates, personalize every detail and download your CV for free.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link to="/register" className="btn-primary px-6 py-3.5 text-sm sm:text-base shadow-glow">
                  Create My Free CV <ArrowRight size={17} />
                </Link>
                <Link to="/templates" className="btn-secondary px-6 py-3.5 text-sm sm:text-base">
                  Explore Templates
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5"><CheckCircle2 size={15} className="text-emerald-500" /> Zero watermarks</span>
                <span className="inline-flex items-center gap-1.5"><CheckCircle2 size={15} className="text-emerald-500" /> Pixel-perfect PDF & DOCX</span>
                <span className="inline-flex items-center gap-1.5"><CheckCircle2 size={15} className="text-emerald-500" /> Google Fonts Studio</span>
              </div>
            </motion.div>

            {/* Animated Interactive Hero CV Mockup */}
            <motion.div
              initial={{ opacity: 0, y: 28, rotateY: -6 }}
              animate={{ opacity: 1, y: 0, rotateY: 0 }}
              transition={{ duration: 0.75, delay: 0.12 }}
              className="relative lg:col-span-6 flex flex-col items-center"
              style={{ perspective: '1200px' }}
            >
              <div className="relative animate-float-slow">
                <div className="rounded-2xl border border-slate-200/80 bg-white p-2 shadow-paper dark:border-white/10">
                  <div className="relative overflow-hidden rounded-xl" style={{ width: 342, height: 484 }}>
                    <div style={{ width: 794, height: 1123, transform: 'scale(0.431)', transformOrigin: 'top left' }}>
                      <ResumeDocumentRenderer content={SAMPLE_PREVIEW_PROFILE} design={heroDesign} isThumbnail />
                    </div>
                  </div>
                </div>

                {/* Floating badge: ATS Score */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.55 }}
                  className="hidden xl:flex absolute -left-36 top-16 items-center gap-2.5 rounded-2xl border border-slate-200/80 bg-white/95 px-3.5 py-2.5 shadow-card backdrop-blur-md dark:border-white/10 dark:bg-slate-900/95"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 font-bold text-xs dark:bg-emerald-900/40 dark:text-emerald-300">
                    98%
                  </div>
                  <div>
                    <p className="text-[11px] font-bold text-midnight dark:text-white">ATS Ready</p>
                    <p className="text-[10px] text-slate-500">Clean linear structure</p>
                  </div>
                </motion.div>

                {/* Floating badge: Palette */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.65 }}
                  className="hidden xl:flex absolute -right-32 bottom-16 items-center gap-2 rounded-2xl border border-slate-200/80 bg-white/95 px-3.5 py-2.5 shadow-card backdrop-blur-md dark:border-white/10 dark:bg-slate-900/95"
                >
                  <Palette size={16} className="text-indigoBrand" />
                  <div>
                    <p className="text-[11px] font-bold text-midnight dark:text-white">Live Theme</p>
                    <p className="text-[10px] text-slate-500">{COLOR_PALETTES[heroPaletteIdx].name}</p>
                  </div>
                </motion.div>
              </div>

              {/* Instant Live Palette Swatches */}
              <div className="mt-5 flex items-center gap-2 rounded-full border border-slate-200 bg-white/90 px-3 py-1.5 shadow-sm backdrop-blur dark:border-white/10 dark:bg-slate-900/90">
                <span className="text-[11px] font-semibold text-slate-500 px-1">Try color:</span>
                {COLOR_PALETTES.slice(0, 6).map((p, idx) => (
                  <button
                    key={p.id}
                    onClick={() => setHeroPaletteIdx(idx)}
                    title={p.name}
                    className={`h-5 w-5 rounded-full transition transform hover:scale-110 ${
                      heroPaletteIdx === idx ? 'ring-2 ring-offset-2 ring-indigoBrand' : ''
                    }`}
                    style={{ backgroundColor: p.primary }}
                  />
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. STATS / TRUST STRIP */}
      <section className="border-y border-slate-200/80 bg-slate-50/60 dark:border-white/10 dark:bg-[#0F1625]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-8 text-center sm:px-6 md:grid-cols-4 lg:px-8">
          {[
            { value: '180+', label: 'Distinct CV Templates' },
            { value: '36+', label: 'Curated Color Palettes' },
            { value: '50+', label: 'Google Fonts Loaded Live' },
            { value: '100%', label: 'Free • Zero Watermarks' },
          ].map((s) => (
            <div key={s.label}>
              <div className="font-display text-2xl sm:text-3xl font-extrabold text-midnight dark:text-white">{s.value}</div>
              <div className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. HOW IT WORKS */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-widest text-indigoBrand">Effortless Workflow</span>
          <h2 className="mt-2 font-display text-3xl font-extrabold text-midnight sm:text-4xl dark:text-white">
            From blank slate to hired in four steps
          </h2>
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { step: '01', icon: Layers, title: 'Build Master Profile', desc: 'Enter experiences, skills, projects, publications, and custom fields once — autosaved continuously.' },
            { step: '02', icon: Palette, title: 'Pick Any of 100+ Designs', desc: 'Switch instantaneously between Classic, Modern, Executive, Technical, Academic, and ATS templates.' },
            { step: '03', icon: Sliders, title: 'Customize Every Pixel', desc: 'Tune Google Fonts, 8 text roles, 13 color tokens, margins, columns, photo shape, and page breaks live.' },
            { step: '04', icon: FileDown, title: 'Export & Tailor', desc: 'Download crisp watermark-free PDF & DOCX files, or spin up job-targeted CV versions in seconds.' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.step}
                whileHover={{ y: -4 }}
                className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card transition dark:border-white/10 dark:bg-slate-900/70"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-lavenderSoft text-indigoBrand dark:bg-indigoBrand/20 dark:text-violetElectric">
                    <Icon size={20} />
                  </span>
                  <span className="font-display text-2xl font-extrabold text-slate-200 dark:text-slate-700">{item.step}</span>
                </div>
                <h3 className="mt-5 font-display text-lg font-bold text-midnight dark:text-white">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{item.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* 4. LIVE 100+ TEMPLATE SHOWCASE */}
      <section className="bg-slate-50 py-20 dark:bg-[#0F1625]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-indigoBrand">Real Template Engine</span>
              <h2 className="mt-2 font-display text-3xl font-extrabold text-midnight sm:text-4xl dark:text-white">
                180 genuinely different templates
              </h2>
              <p className="mt-2 max-w-xl text-sm text-slate-600 dark:text-slate-400">
                US, UK, European, ATS-friendly, live SVG chart templates & horizontal landscape layouts — rendered live by our document engine.
              </p>
            </div>
            <Link to="/templates" className="btn-secondary shrink-0">
              View All 180 Templates <ArrowRight size={15} />
            </Link>
          </div>

          <div className="mt-8 flex flex-wrap gap-2">
            <button
              onClick={() => setActiveCat('all')}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                activeCat === 'all' ? 'bg-indigoBrand text-white shadow-sm' : 'bg-white text-slate-600 border border-slate-200 hover:border-indigoBrand/40 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300'
              }`}
            >
              Featured
            </button>
            {TEMPLATE_CATEGORIES.slice(0, 7).map((cat) => (
              <button
                key={cat.slug}
                onClick={() => setActiveCat(cat.slug)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  activeCat === cat.slug ? 'bg-indigoBrand text-white shadow-sm' : 'bg-white text-slate-600 border border-slate-200 hover:border-indigoBrand/40 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300'
                }`}
              >
                {cat.label} ({cat.count})
              </button>
            ))}
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {showcaseTemplates.map((tpl) => (
              <Link
                key={tpl.id}
                to={`/templates?preview=${tpl.id}`}
                className="group flex flex-col rounded-2xl border border-slate-200/80 bg-white p-3 shadow-card transition hover:-translate-y-1 hover:border-indigoBrand/40 hover:shadow-glow dark:border-white/10 dark:bg-slate-900"
              >
                <div className="flex justify-center overflow-hidden rounded-xl bg-slate-100 p-2 dark:bg-slate-800">
                  <TemplateThumbnail template={tpl} scale={0.28} className="rounded shadow-sm" />
                </div>
                <div className="mt-3 flex items-start justify-between gap-2 px-1">
                  <div>
                    <h3 className="text-sm font-bold text-midnight group-hover:text-indigoBrand dark:text-white">{tpl.name}</h3>
                    <p className="text-[11px] text-slate-500">{tpl.categoryLabel}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                    {tpl.atsClassification === 'ATS-Optimized' ? 'ATS+' : tpl.atsClassification === 'ATS-Friendly' ? 'ATS' : 'Visual'}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. DESIGN CUSTOMIZATION & AI SHOWCASE */}
      <section id="customize" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-2">
          <div className="rounded-3xl bg-midnight-gradient p-8 sm:p-10 text-white mesh-dark shadow-paper">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-violetElectric">
              <Type size={13} /> Design Studio
            </span>
            <h3 className="mt-4 font-display text-2xl sm:text-3xl font-extrabold">
              Canva-simple customization. Designer-grade control.
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Independently configure heading, name, job title, company, body, and date typography with dynamic Google Fonts. Adjust 13 color tokens, gradients, subtle patterns, margins, photo shape, bullets, icons, and section order — watching every change live.
            </p>
            <div className="mt-6 grid grid-cols-2 gap-3 text-xs">
              {['50+ Google Fonts', '36+ Color Palettes', 'Undo & Redo History', 'Reusable Personal Themes'].map((f) => (
                <div key={f} className="flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2">
                  <CheckCircle2 size={14} className="text-violetElectric shrink-0" />
                  <span>{f}</span>
                </div>
              ))}
            </div>
          </div>

          <div id="ai-assistant" className="rounded-3xl border border-indigoBrand/20 bg-lavenderSoft/60 p-8 sm:p-10 dark:border-indigoBrand/30 dark:bg-indigoBrand/10">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigoBrand/15 px-3 py-1 text-xs font-semibold text-indigoBrand dark:text-violetElectric">
              <Bot size={13} /> Honest AI Career Assistant
            </span>
            <h3 className="mt-4 font-display text-2xl sm:text-3xl font-extrabold text-midnight dark:text-white">
              Tailor for every role. Zero fabricated facts.
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Paste any job description to extract skills, surface matching vs. missing keywords, compute a transparent match score, and polish bullet points. Works seamlessly out-of-the-box with zero API keys required.
            </p>
            <div className="mt-6 grid grid-cols-2 gap-3 text-xs text-midnight dark:text-slate-200">
              {['Keyword Gap Analysis', 'Action Verb Polishing', 'ATS Readiness Audit', 'User Review Required'].map((f) => (
                <div key={f} className="flex items-center gap-2 rounded-xl bg-white px-3 py-2 shadow-sm dark:bg-slate-900">
                  <Target size={14} className="text-indigoBrand shrink-0" />
                  <span>{f}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. FEATURES GRID */}
      <section className="bg-slate-50/70 py-20 dark:bg-[#0F1625]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-widest text-indigoBrand">Built for Real Careers</span>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-midnight dark:text-white">
              Everything you need to craft standout applications
            </h2>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { icon: ShieldCheck, title: 'Privacy-First Security', desc: 'HttpOnly refresh tokens, password hashing, sanitized inputs, and private resume snapshots — even admins cannot read your CV.' },
              { icon: Globe, title: 'A4 & US Letter Ready', desc: 'Switch international paper formats cleanly with consistent margins, live page-break guides, and clickable links.' },
              { icon: Layers, title: '24+ Extra Sections & Custom Fields', desc: 'Add publications, patents, conferences, teaching, open source, military service, or build custom fields of 11 data types.' },
              { icon: Zap, title: 'Instant Autosave & Versioning', desc: 'Keep unlimited job-specific CV versions, snapshot milestones, and restore any prior draft whenever needed.' },
              { icon: FileDown, title: 'PDF, DOCX & JSON Backup', desc: 'Download print-accurate PDFs via Puppeteer, editable Word .docx files, or export your full master profile as JSON.' },
              { icon: Sparkles, title: 'Google Sign-In', desc: 'Import permitted profile info smoothly with mandatory review consent — never overwriting your saved edits.' },
            ].map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="rounded-2xl border border-slate-200/80 bg-white p-6 dark:border-white/10 dark:bg-slate-900/70">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-lavenderSoft text-indigoBrand dark:bg-indigoBrand/20 dark:text-violetElectric">
                    <Icon size={18} />
                  </div>
                  <h3 className="mt-4 font-bold text-midnight dark:text-white">{f.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. FAQ */}
      <section id="faq" className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
        <h2 className="text-center font-display text-3xl font-extrabold text-midnight dark:text-white">
          Frequently asked questions
        </h2>
        <div className="mt-10 space-y-3">
          {FAQS.map((item, idx) => (
            <div key={idx} className="rounded-2xl border border-slate-200 bg-white overflow-hidden dark:border-white/10 dark:bg-slate-900">
              <button
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-bold text-midnight dark:text-white"
              >
                <span>{item.q}</span>
                <ChevronDown size={17} className={`shrink-0 text-slate-400 transition ${openFaq === idx ? 'rotate-180 text-indigoBrand' : ''}`} />
              </button>
              {openFaq === idx && (
                <div className="border-t border-slate-100 px-5 py-4 text-sm leading-relaxed text-slate-600 dark:border-white/10 dark:text-slate-400">
                  {item.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 8. FINAL CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-midnight-gradient px-6 py-16 text-center text-white shadow-paper mesh-dark sm:px-12">
          <h2 className="font-display text-3xl font-extrabold sm:text-4xl">
            Your Experience. Your Story. Your Next Opportunity.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm sm:text-base text-slate-300">
            Start building your career-defining resume in minutes — free forever, with zero watermarks and complete ownership of your data.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3.5">
            <Link to="/register" className="btn-primary px-7 py-3.5 text-base shadow-glow-violet">
              Create My Free CV <ArrowRight size={17} />
            </Link>
            <Link to="/templates" className="inline-flex items-center justify-center rounded-xl border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20">
              Explore 100+ Templates
            </Link>
          </div>
        </div>
      </section>
    </MarketingLayout>
  );
};
