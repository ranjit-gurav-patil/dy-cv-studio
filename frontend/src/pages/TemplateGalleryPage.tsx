import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search, Heart, Eye, Columns2, Check, X, Sparkles } from 'lucide-react';
import { MarketingLayout } from '@/layouts/MarketingLayout';
import { AppLayout } from '@/layouts/AppLayout';
import { TemplateThumbnail } from '@/components/common/TemplateThumbnail';
import { ResumeDocumentRenderer } from '@/templates/ResumeDocumentRenderer';
import { TEMPLATE_CATALOG } from '@/templates/templateCatalog';
import { TEMPLATE_CATEGORIES } from '@shared/constants';
import { SAMPLE_PREVIEW_PROFILE } from '@/utils/sampleProfile';
import { api, extractErrorMessage } from '@/services/api';
import { useAuthStore } from '@/store/useAuthStore';
import { toast } from '@/store/useToastStore';
import type { TemplateDefinition } from '@shared/types';

export const TemplateGalleryPage: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [ats, setAts] = useState('all');
  const [level, setLevel] = useState('all');
  const [orientation, setOrientation] = useState('all');
  const [onlyCharts, setOnlyCharts] = useState(false);
  const [sort, setSort] = useState<'popular' | 'newest' | 'name'>('popular');
  const [favorites, setFavorites] = useState<string[]>([]);
  const [onlyFavs, setOnlyFavs] = useState(false);

  const [previewTpl, setPreviewTpl] = useState<TemplateDefinition | null>(() => {
    const pid = params.get('preview');
    return pid ? TEMPLATE_CATALOG.find((t) => t.id === pid) || null : null;
  });
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [showCompare, setShowCompare] = useState(false);
  const [creatingId, setCreatingId] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      api.get('/templates/favorites/mine').then((r) => setFavorites(r.data.data.favoriteIds || [])).catch(() => undefined);
    }
  }, [user]);

  const filtered = useMemo(() => {
    let list = [...TEMPLATE_CATALOG];
    if (category !== 'all') list = list.filter((t) => t.category === category);
    if (ats !== 'all') list = list.filter((t) => t.atsClassification === ats);
    if (level !== 'all') list = list.filter((t) => t.experienceLevels.includes(level as any));
    if (orientation !== 'all') list = list.filter((t) => (t.defaultDesign.layout.orientation || 'portrait') === orientation);
    if (onlyCharts) list = list.filter((t) => Boolean(t.defaultDesign.layout.chart?.enabled));
    if (onlyFavs) list = list.filter((t) => favorites.includes(t.id));
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.categoryLabel.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.tags.some((tg) => tg.toLowerCase().includes(q))
      );
    }
    if (sort === 'popular') list.sort((a, b) => b.popularity - a.popularity);
    else if (sort === 'newest') list.sort((a, b) => Number(!!b.isNew) - Number(!!a.isNew));
    else list.sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [category, ats, level, orientation, onlyCharts, sort, query, onlyFavs, favorites]);

  const toggleFav = async (templateId: string) => {
    if (!user) {
      toast.info('Sign in to save favorite templates.');
      return;
    }
    try {
      const res = await api.post(`/templates/favorites/${templateId}`);
      setFavorites((prev) =>
        res.data.data.favorited ? [...prev, templateId] : prev.filter((id) => id !== templateId)
      );
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  };

  const useTemplate = async (tpl: TemplateDefinition) => {
    if (!user) {
      navigate('/register');
      return;
    }
    setCreatingId(tpl.id);
    try {
      const res = await api.post('/resumes', {
        title: `${tpl.name} CV`,
        templateId: tpl.id,
        design: tpl.defaultDesign,
      });
      toast.success(`Created CV using ${tpl.name}!`);
      navigate(`/editor/${res.data.data.resume._id}`);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setCreatingId(null);
    }
  };

  const compareTemplates = TEMPLATE_CATALOG.filter((t) => compareIds.includes(t.id));

  const inner = (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-lavenderSoft px-3 py-1 text-[11px] font-bold text-indigoBrand dark:bg-indigoBrand/20 dark:text-violetElectric">
            <Sparkles size={12} /> {TEMPLATE_CATALOG.length} Distinct Templates
          </span>
          <h1 className="mt-2 font-display text-3xl font-extrabold text-midnight dark:text-white">
            Template Gallery
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Switch between any layout at any time without losing a single line of your content.
          </p>
        </div>

        {compareIds.length === 2 && (
          <button onClick={() => setShowCompare(true)} className="btn-primary text-xs">
            <Columns2 size={15} /> Compare Selected (2)
          </button>
        )}
      </div>

      {/* Filters Toolbar */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-card space-y-3 dark:border-white/10 dark:bg-slate-900">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-3">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              className="input-field pl-9 py-2 text-xs"
              placeholder="Search US, UK, Chart, Landscape…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <select className="md:col-span-2 input-field py-2 text-xs" value={ats} onChange={(e) => setAts(e.target.value)}>
            <option value="all">All ATS Types</option>
            <option value="ATS-Optimized">ATS-Optimized</option>
            <option value="ATS-Friendly">ATS-Friendly</option>
            <option value="Creative / Visual">Creative / Visual</option>
          </select>
          <select className="md:col-span-2 input-field py-2 text-xs" value={orientation} onChange={(e) => setOrientation(e.target.value)}>
            <option value="all">All Layouts</option>
            <option value="portrait">Portrait (Vertical)</option>
            <option value="landscape">Horizontal (Landscape)</option>
          </select>
          <select className="md:col-span-2 input-field py-2 text-xs" value={level} onChange={(e) => setLevel(e.target.value)}>
            <option value="all">All Experience</option>
            <option value="Fresher">Fresher</option>
            <option value="Mid-Level">Mid-Level</option>
            <option value="Senior">Senior</option>
            <option value="Executive">Executive</option>
            <option value="Academic">Academic</option>
          </select>
          <button
            onClick={() => setOnlyCharts(!onlyCharts)}
            className={`md:col-span-1 inline-flex items-center justify-center rounded-xl border px-2.5 py-2 text-xs font-semibold transition ${
              onlyCharts ? 'border-cyan-400 bg-cyan-50 text-cyan-700' : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
            }`}
            title="Show templates with embedded charts"
          >
            Charts
          </button>
          <button
            onClick={() => setOnlyFavs(!onlyFavs)}
            className={`md:col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
              onlyFavs ? 'border-rose-300 bg-rose-50 text-rose-600' : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
            }`}
          >
            <Heart size={13} className={onlyFavs ? 'fill-rose-500' : ''} /> Favs ({favorites.length})
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setCategory('all')}
            className={`rounded-full px-3.5 py-1 text-[11px] font-semibold transition ${
              category === 'all' ? 'bg-indigoBrand text-white' : 'bg-slate-100 text-slate-600 hover:bg-lavenderSoft dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            All ({TEMPLATE_CATALOG.length})
          </button>
          {TEMPLATE_CATEGORIES.map((c) => (
            <button
              key={c.slug}
              onClick={() => setCategory(c.slug)}
              className={`rounded-full px-3.5 py-1 text-[11px] font-semibold transition ${
                category === c.slug ? 'bg-indigoBrand text-white' : 'bg-slate-100 text-slate-600 hover:bg-lavenderSoft dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {c.label} ({c.count})
            </button>
          ))}
        </div>
      </div>

      <p className="text-xs text-slate-500">
        Showing <strong>{filtered.length}</strong> of {TEMPLATE_CATALOG.length} templates
      </p>

      {/* Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.map((tpl) => {
          const isFav = favorites.includes(tpl.id);
          const isCompared = compareIds.includes(tpl.id);
          return (
            <div
              key={tpl.id}
              className={`group flex flex-col rounded-2xl border bg-white p-3 shadow-card transition hover:-translate-y-1 hover:shadow-glow dark:bg-slate-900 ${
                isCompared ? 'border-indigoBrand ring-2 ring-indigoBrand/25' : 'border-slate-200/80 dark:border-white/10'
              }`}
            >
              <div className="relative flex justify-center overflow-hidden rounded-xl bg-slate-100 p-2.5 dark:bg-slate-800">
                <TemplateThumbnail template={tpl} scale={0.28} className="rounded shadow-sm" />
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-midnight/65 opacity-0 backdrop-blur-[2px] transition group-hover:opacity-100 p-4">
                  <button
                    onClick={() => useTemplate(tpl)}
                    disabled={creatingId === tpl.id}
                    className="btn-primary py-2 px-4 text-xs w-full max-w-[160px]"
                  >
                    {creatingId === tpl.id ? 'Creating…' : 'Use Template'}
                  </button>
                  <button
                    onClick={() => setPreviewTpl(tpl)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/95 px-4 py-2 text-xs font-semibold text-midnight w-full max-w-[160px] hover:bg-white"
                  >
                    <Eye size={13} /> Full Preview
                  </button>
                </div>

                {tpl.isNew && (
                  <span className="absolute top-2 left-2 rounded-full bg-indigoBrand px-2 py-0.5 text-[10px] font-bold text-white shadow">
                    NEW
                  </span>
                )}
                {tpl.defaultDesign.layout.orientation === 'landscape' && (
                  <span className="absolute bottom-2 left-2 rounded-full bg-midnight/85 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white shadow">
                    Landscape
                  </span>
                )}
                {tpl.defaultDesign.layout.chart?.enabled && (
                  <span className="absolute bottom-2 right-2 rounded-full bg-cyan-600/95 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white shadow">
                    Chart
                  </span>
                )}

                <button
                  onClick={() => toggleFav(tpl.id)}
                  className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-slate-500 shadow hover:text-rose-500 transition"
                  title="Favorite"
                >
                  <Heart size={13} className={isFav ? 'fill-rose-500 text-rose-500' : ''} />
                </button>
              </div>

              <div className="mt-3 px-1 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold text-midnight dark:text-white leading-snug">{tpl.name}</h3>
                    <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                      {tpl.atsClassification === 'ATS-Optimized' ? 'ATS+' : tpl.atsClassification === 'ATS-Friendly' ? 'ATS' : 'Visual'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">{tpl.categoryLabel}</p>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px] dark:border-white/10">
                  <button
                    onClick={() => toggleCompare(tpl.id)}
                    className={`inline-flex items-center gap-1 font-semibold transition ${
                      isCompared ? 'text-indigoBrand' : 'text-slate-400 hover:text-midnight dark:hover:text-white'
                    }`}
                  >
                    {isCompared ? <Check size={12} /> : <Columns2 size={12} />}
                    {isCompared ? 'Selected' : 'Compare'}
                  </button>
                  <span className="text-slate-400">{tpl.defaultDesign.typography.name.fontFamily}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Preview Modal */}
      {previewTpl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4">
          <div className="flex flex-col max-h-[92vh] w-full max-w-4xl rounded-3xl bg-white shadow-2xl overflow-hidden dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-white/10">
              <div>
                <h2 className="font-display text-lg font-extrabold text-midnight dark:text-white">{previewTpl.name}</h2>
                <p className="text-xs text-slate-500">{previewTpl.categoryLabel} • {previewTpl.atsClassification} • {previewTpl.defaultDesign.layout.archetype}</p>
              </div>
              <div className="flex items-center gap-2.5">
                <button onClick={() => useTemplate(previewTpl)} className="btn-primary py-2 text-xs">
                  Use This Template
                </button>
                <button onClick={() => setPreviewTpl(null)} className="rounded-xl border border-slate-200 p-2 text-slate-500 hover:bg-slate-100 dark:border-slate-700">
                  <X size={16} />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-auto bg-slate-100 p-6 flex justify-center dark:bg-slate-950">
              {previewTpl.defaultDesign.layout.orientation === 'landscape' ? (
                <div className="shadow-paper origin-top" style={{ width: 808, height: 572 }}>
                  <div style={{ width: 1123, height: 794, transform: 'scale(0.72)', transformOrigin: 'top left' }}>
                    <ResumeDocumentRenderer content={SAMPLE_PREVIEW_PROFILE} design={previewTpl.defaultDesign} />
                  </div>
                </div>
              ) : (
                <div className="shadow-paper origin-top" style={{ width: 635, height: 898 }}>
                  <div style={{ width: 794, height: 1123, transform: 'scale(0.8)', transformOrigin: 'top left' }}>
                    <ResumeDocumentRenderer content={SAMPLE_PREVIEW_PROFILE} design={previewTpl.defaultDesign} />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Compare Modal */}
      {showCompare && compareTemplates.length === 2 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4">
          <div className="flex flex-col max-h-[92vh] w-full max-w-6xl rounded-3xl bg-white shadow-2xl overflow-hidden dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-white/10">
              <h2 className="font-display text-lg font-extrabold text-midnight dark:text-white">Compare Templates Side-by-Side</h2>
              <button onClick={() => setShowCompare(false)} className="rounded-xl border border-slate-200 p-2 text-slate-500"><X size={16} /></button>
            </div>
            <div className="flex-1 overflow-auto bg-slate-100 p-6 grid md:grid-cols-2 gap-6 dark:bg-slate-950">
              {compareTemplates.map((tpl) => (
                <div key={tpl.id} className="flex flex-col items-center gap-3">
                  <div className="flex w-full items-center justify-between">
                    <div>
                      <div className="font-bold text-sm text-midnight dark:text-white">{tpl.name}</div>
                      <div className="text-xs text-slate-500">{tpl.categoryLabel} • {tpl.atsClassification}</div>
                    </div>
                    <button onClick={() => useTemplate(tpl)} className="btn-primary py-1.5 px-3 text-xs">Choose</button>
                  </div>
                  <div className="shadow-paper rounded overflow-hidden">
                    <TemplateThumbnail template={tpl} scale={0.56} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );

  if (user) {
    return <AppLayout>{inner}</AppLayout>;
  }

  return (
    <MarketingLayout>
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">{inner}</div>
    </MarketingLayout>
  );
};
