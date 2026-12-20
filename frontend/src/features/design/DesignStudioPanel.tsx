import React, { useState } from 'react';
import {
  Type,
  Palette,
  Layout,
  Image as ImageIcon,
  ListOrdered,
  RotateCcw,
  BookmarkPlus,
  ChevronUp,
  ChevronDown,
  Eye,
  EyeOff,
} from 'lucide-react';
import { COLOR_PALETTES, GOOGLE_FONTS_CATALOG } from '@shared/constants';
import type { ResumeDesignConfig, TextRoleStyle, TypographyConfig } from '@shared/types';
import { api } from '@/services/api';
import { toast } from '@/store/useToastStore';

interface Props {
  design: ResumeDesignConfig;
  onChange: (next: ResumeDesignConfig) => void;
  onResetDefault: () => void;
}

const TEXT_ROLES: { key: keyof TypographyConfig; label: string }[] = [
  { key: 'name', label: 'Name' },
  { key: 'heading', label: 'Headline' },
  { key: 'subheading', label: 'Title / Subhead' },
  { key: 'sectionHeading', label: 'Section Heading' },
  { key: 'jobTitle', label: 'Job Title' },
  { key: 'companyName', label: 'Company Name' },
  { key: 'body', label: 'Body Text' },
  { key: 'date', label: 'Dates & Meta' },
];

const COLOR_TOKENS: { key: keyof ResumeDesignConfig['colors']; label: string }[] = [
  { key: 'primary', label: 'Primary' },
  { key: 'secondary', label: 'Secondary' },
  { key: 'accent', label: 'Accent' },
  { key: 'heading', label: 'Headings' },
  { key: 'body', label: 'Body Text' },
  { key: 'muted', label: 'Muted Text' },
  { key: 'border', label: 'Borders' },
  { key: 'divider', label: 'Dividers' },
  { key: 'link', label: 'Links' },
  { key: 'icon', label: 'Icons' },
  { key: 'background', label: 'Page BG' },
  { key: 'sidebarBackground', label: 'Sidebar BG' },
  { key: 'headerBackground', label: 'Header BG' },
];

export const DesignStudioPanel: React.FC<Props> = ({ design, onChange, onResetDefault }) => {
  const [subTab, setSubTab] = useState<'type' | 'color' | 'layout' | 'sections'>('type');
  const [selectedRole, setSelectedRole] = useState<keyof TypographyConfig>('body');
  const [fontFilter, setFontFilter] = useState('all');
  const [fontSearch, setFontSearch] = useState('');

  const updateTypo = (role: keyof TypographyConfig, patch: Partial<TextRoleStyle>) => {
    onChange({
      ...design,
      typography: {
        ...design.typography,
        [role]: { ...design.typography[role], ...patch },
      },
    });
  };

  const updateColor = (key: keyof ResumeDesignConfig['colors'], val: string) => {
    onChange({ ...design, colors: { ...design.colors, [key]: val } });
  };

  const applyPalette = (pal: (typeof COLOR_PALETTES)[number]) => {
    onChange({
      ...design,
      colors: {
        ...design.colors,
        primary: pal.primary,
        secondary: pal.secondary,
        accent: pal.accent,
        heading: pal.heading,
        body: pal.body,
        muted: pal.muted,
        border: pal.border,
        divider: pal.border,
        link: pal.primary,
        icon: pal.primary,
        headerBackground: ['full-banner', 'diagonal-accent', 'terminal-bar', 'asymmetric-photo'].includes(design.layout.headerVariant)
          ? pal.headerBackground
          : '#FFFFFF',
        sidebarBackground: pal.sidebarBackground,
      },
    });
  };

  const updateLayout = (patch: Partial<ResumeDesignConfig['layout']>) => {
    onChange({ ...design, layout: { ...design.layout, ...patch } });
  };

  const saveAsTheme = async () => {
    const name = window.prompt('Save current design as reusable personal theme:');
    if (!name?.trim()) return;
    try {
      await api.post('/themes', { name: name.trim(), design });
      toast.success(`Saved theme "${name.trim()}"!`);
    } catch {
      toast.error('Failed to save theme.');
    }
  };

  const moveSection = (idx: number, dir: -1 | 1) => {
    const sorted = [...design.sections].sort((a, b) => a.order - b.order);
    const target = idx + dir;
    if (target < 0 || target >= sorted.length) return;
    [sorted[idx], sorted[target]] = [sorted[target], sorted[idx]];
    onChange({
      ...design,
      sections: sorted.map((s, i) => ({ ...s, order: i })),
    });
  };

  const filteredFonts = GOOGLE_FONTS_CATALOG.filter((f) => {
    if (fontFilter !== 'all' && f.category !== fontFilter) return false;
    if (fontSearch.trim() && !f.family.toLowerCase().includes(fontSearch.toLowerCase())) return false;
    return true;
  });

  const activeStyle = design.typography[selectedRole];

  return (
    <div className="flex h-full flex-col bg-white dark:bg-[#111827]">
      {/* Sub-navigation */}
      <div className="grid grid-cols-4 border-b border-slate-200 dark:border-white/10">
        {[
          { k: 'type', label: 'Fonts', icon: Type },
          { k: 'color', label: 'Colors', icon: Palette },
          { k: 'layout', label: 'Layout', icon: Layout },
          { k: 'sections', label: 'Order', icon: ListOrdered },
        ].map((t) => {
          const Icon = t.icon;
          const active = subTab === t.k;
          return (
            <button
              key={t.k}
              onClick={() => setSubTab(t.k as any)}
              className={`flex flex-col items-center gap-1 py-2.5 text-[10px] font-bold uppercase tracking-wider transition border-b-2 ${
                active
                  ? 'border-indigoBrand text-indigoBrand bg-lavenderSoft/40 dark:bg-indigoBrand/15 dark:text-violetElectric'
                  : 'border-transparent text-slate-400 hover:text-midnight dark:hover:text-white'
              }`}
            >
              <Icon size={15} />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Controls body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5 text-xs">
        {subTab === 'type' && (
          <>
            <div>
              <label className="font-bold text-[11px] uppercase tracking-wider text-slate-400">Text Element</label>
              <div className="mt-2 grid grid-cols-2 gap-1.5">
                {TEXT_ROLES.map((r) => (
                  <button
                    key={r.key}
                    onClick={() => setSelectedRole(r.key)}
                    className={`rounded-lg px-2.5 py-1.5 text-left text-[11px] font-semibold transition border ${
                      selectedRole === r.key
                        ? 'border-indigoBrand bg-lavenderSoft text-indigoBrand dark:bg-indigoBrand/20 dark:text-violetElectric'
                        : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="font-bold text-[11px] uppercase tracking-wider text-slate-400">Google Fonts</label>
                <select className="rounded-lg border border-slate-200 px-2 py-1 text-[10px] dark:border-slate-700 dark:bg-slate-800" value={fontFilter} onChange={(e) => setFontFilter(e.target.value)}>
                  <option value="all">All Categories</option>
                  <option value="sans-serif">Sans-serif</option>
                  <option value="serif">Serif</option>
                  <option value="display">Display</option>
                  <option value="handwriting">Handwriting</option>
                  <option value="calligraphy">Calligraphy</option>
                  <option value="script">Script</option>
                  <option value="monospace">Monospace</option>
                </select>
              </div>
              <input className="input-field py-1.5 text-xs" placeholder="Search Google Font…" value={fontSearch} onChange={(e) => setFontSearch(e.target.value)} />
              <div className="max-h-40 overflow-y-auto rounded-xl border border-slate-200 divide-y divide-slate-100 dark:border-slate-700 dark:divide-slate-800">
                {filteredFonts.map((f) => (
                  <button
                    key={f.family}
                    onClick={() => updateTypo(selectedRole, { fontFamily: f.family })}
                    className={`flex w-full items-center justify-between px-3 py-2 text-left text-xs transition hover:bg-lavenderSoft/50 ${
                      activeStyle.fontFamily === f.family ? 'bg-lavenderSoft font-bold text-indigoBrand dark:bg-indigoBrand/20' : ''
                    }`}
                  >
                    <span>{f.family}</span>
                    <span className="text-[10px] text-slate-400">{f.category}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-semibold text-slate-500">Size ({activeStyle.fontSize}pt)</label>
                <input type="range" min={6.5} max={36} step={0.5} value={activeStyle.fontSize} onChange={(e) => updateTypo(selectedRole, { fontSize: Number(e.target.value) })} className="w-full accent-indigoBrand mt-1" />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-500">Weight</label>
                <select className="input-field py-1 text-xs mt-1" value={activeStyle.fontWeight} onChange={(e) => updateTypo(selectedRole, { fontWeight: Number(e.target.value) })}>
                  {[300, 400, 500, 600, 700, 800].map((w) => <option key={w} value={w}>{w}</option>)}
                </select>
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-500">Line Height ({activeStyle.lineHeight ?? 1.4})</label>
                <input type="range" min={1} max={2.2} step={0.05} value={activeStyle.lineHeight ?? 1.4} onChange={(e) => updateTypo(selectedRole, { lineHeight: Number(e.target.value) })} className="w-full accent-indigoBrand mt-1" />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-500">Letter Spacing</label>
                <input type="range" min={-0.05} max={0.25} step={0.01} value={activeStyle.letterSpacing ?? 0} onChange={(e) => updateTypo(selectedRole, { letterSpacing: Number(e.target.value) })} className="w-full accent-indigoBrand mt-1" />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-500">Transform</label>
                <select className="input-field py-1 text-xs mt-1" value={activeStyle.textTransform || 'none'} onChange={(e) => updateTypo(selectedRole, { textTransform: e.target.value as any })}>
                  <option value="none">Normal</option><option value="uppercase">UPPERCASE</option><option value="capitalize">Capitalize</option>
                </select>
              </div>
              <div className="flex items-end gap-2">
                <label className="flex items-center gap-1.5 text-[11px] font-semibold pb-1.5 cursor-pointer">
                  <input type="checkbox" checked={!!activeStyle.italic} onChange={(e) => updateTypo(selectedRole, { italic: e.target.checked })} /> Italic
                </label>
              </div>
            </div>
          </>
        )}

        {subTab === 'color' && (
          <>
            <div>
              <label className="font-bold text-[11px] uppercase tracking-wider text-slate-400">36 Curated Palettes</label>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {COLOR_PALETTES.map((pal) => (
                  <button
                    key={pal.id}
                    onClick={() => applyPalette(pal)}
                    title={pal.name}
                    className="flex flex-col items-start rounded-xl border border-slate-200 p-1.5 hover:border-indigoBrand transition dark:border-slate-700"
                  >
                    <div className="flex w-full h-4 rounded-md overflow-hidden">
                      <span className="flex-1" style={{ backgroundColor: pal.primary }} />
                      <span className="flex-1" style={{ backgroundColor: pal.secondary }} />
                      <span className="flex-1" style={{ backgroundColor: pal.accent }} />
                    </div>
                    <span className="mt-1 truncate w-full text-[9px] font-semibold text-slate-600 dark:text-slate-300">{pal.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="font-bold text-[11px] uppercase tracking-wider text-slate-400">Custom Color Tokens</label>
              <div className="mt-2 grid grid-cols-2 gap-2.5">
                {COLOR_TOKENS.map((tok) => (
                  <div key={tok.key} className="flex items-center gap-2 rounded-lg border border-slate-200 p-1.5 dark:border-slate-700">
                    <input
                      type="color"
                      value={design.colors[tok.key] || '#111827'}
                      onChange={(e) => updateColor(tok.key, e.target.value)}
                      className="h-6 w-6 cursor-pointer rounded border-0 bg-transparent p-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-[10px] font-semibold truncate">{tok.label}</div>
                      <input
                        className="w-full text-[10px] font-mono bg-transparent text-slate-500 focus:outline-none"
                        value={design.colors[tok.key] || ''}
                        onChange={(e) => updateColor(tok.key, e.target.value)}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2 border-t border-slate-100 pt-3 dark:border-white/10">
              <label className="font-bold text-[11px] uppercase tracking-wider text-slate-400">Background Style</label>
              <select
                className="input-field py-1.5 text-xs"
                value={design.background.type}
                onChange={(e) => onChange({ ...design, background: { ...design.background, type: e.target.value as any } })}
              >
                <option value="solid">Solid Clean Color</option>
                <option value="gradient">Subtle Gradient</option>
                <option value="pattern">Subtle Pattern</option>
              </select>
              {design.background.type === 'pattern' && (
                <select
                  className="input-field py-1.5 text-xs"
                  value={design.background.pattern || 'dots'}
                  onChange={(e) => onChange({ ...design, background: { ...design.background, pattern: e.target.value as any } })}
                >
                  <option value="dots">Dots</option>
                  <option value="grid">Blueprint Grid</option>
                  <option value="lines">Horizontal Lines</option>
                  <option value="subtle-diagonal">Diagonal Lines</option>
                </select>
              )}
              {design.background.type === 'gradient' && (
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-slate-500">End color</span>
                  <input type="color" value={design.background.gradientEnd || '#F0EDFF'} onChange={(e) => onChange({ ...design, background: { ...design.background, gradientEnd: e.target.value } })} />
                </div>
              )}
            </div>
          </>
        )}

        {subTab === 'layout' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-semibold text-slate-500">Paper Size</label>
                <select className="input-field py-1.5 text-xs mt-1" value={design.layout.paperSize} onChange={(e) => updateLayout({ paperSize: e.target.value as any })}>
                  <option value="A4">A4 (210 × 297mm)</option>
                  <option value="LETTER">US Letter (8.5 × 11in)</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-500">Orientation</label>
                <select className="input-field py-1.5 text-xs mt-1" value={design.layout.orientation || 'portrait'} onChange={(e) => updateLayout({ orientation: e.target.value as any })}>
                  <option value="portrait">Portrait (Vertical)</option>
                  <option value="landscape">Landscape (Horizontal)</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-500">Columns</label>
                <select
                  className="input-field py-1.5 text-xs mt-1"
                  value={design.layout.columns}
                  onChange={(e) => {
                    const col = e.target.value as any;
                    updateLayout({ columns: col, sidebarPosition: col === 'single' ? 'none' : design.layout.sidebarPosition === 'none' ? 'left' : design.layout.sidebarPosition });
                  }}
                >
                  <option value="single">Single Column</option>
                  <option value="two">Two Columns</option>
                  <option value="three">Three-Column Hybrid</option>
                </select>
              </div>
              {design.layout.columns !== 'single' && (
                <>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-500">Sidebar Side</label>
                    <select className="input-field py-1.5 text-xs mt-1" value={design.layout.sidebarPosition} onChange={(e) => updateLayout({ sidebarPosition: e.target.value as any })}>
                      <option value="left">Left</option>
                      <option value="right">Right</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-500">Sidebar Width ({design.layout.sidebarWidth}%)</label>
                    <input type="range" min={24} max={42} value={design.layout.sidebarWidth} onChange={(e) => updateLayout({ sidebarWidth: Number(e.target.value) })} className="w-full accent-indigoBrand mt-2" />
                  </div>
                </>
              )}
              <div>
                <label className="text-[11px] font-semibold text-slate-500">Header Layout</label>
                <select className="input-field py-1.5 text-xs mt-1" value={design.layout.headerVariant} onChange={(e) => updateLayout({ headerVariant: e.target.value as any })}>
                  <option value="left-clean">Left Clean</option>
                  <option value="centered">Centered Classic</option>
                  <option value="split-contact">Split Contact</option>
                  <option value="full-banner">Full Color Banner</option>
                  <option value="diagonal-accent">Diagonal Accent</option>
                  <option value="monogram-box">Monogram Crest</option>
                  <option value="terminal-bar">Developer Terminal</option>
                  <option value="editorial-masthead">Editorial Masthead</option>
                  <option value="sidebar-embedded">Embedded Sidebar</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-500">Heading Style</label>
                <select className="input-field py-1.5 text-xs mt-1" value={design.layout.headingStyle} onChange={(e) => updateLayout({ headingStyle: e.target.value as any })}>
                  <option value="underline">Underline Rule</option>
                  <option value="double-rule">Double Rule</option>
                  <option value="left-bar">Left Accent Bar</option>
                  <option value="pill-tag">Pill Badge</option>
                  <option value="numbered">Numbered (01)</option>
                  <option value="boxed-filled">Filled Box</option>
                  <option value="small-caps-rule">Small-Caps Line</option>
                  <option value="icon-badge">Icon Badge</option>
                  <option value="dotted-tail">Dotted Tail</option>
                  <option value="clean-uppercase">Minimal Upper</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-500">Skills Style</label>
                <select className="input-field py-1.5 text-xs mt-1" value={design.layout.skillDisplayStyle} onChange={(e) => updateLayout({ skillDisplayStyle: e.target.value as any })}>
                  <option value="tags">Pill Tags</option>
                  <option value="bars">Progress Bars</option>
                  <option value="percentages">Percentages</option>
                  <option value="dots">Rating Dots</option>
                  <option value="grouped-list">Grouped Text</option>
                  <option value="compact-inline">Inline Text</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-500">Bullet Style</label>
                <select className="input-field py-1.5 text-xs mt-1" value={design.layout.bulletStyle} onChange={(e) => updateLayout({ bulletStyle: e.target.value as any })}>
                  <option value="disc">• Disc</option><option value="circle">◦ Circle</option><option value="square">▪ Square</option><option value="dash">— Dash</option><option value="arrow">▸ Arrow</option><option value="check">✓ Check</option><option value="none">None</option>
                </select>
              </div>
            </div>

            <div className="space-y-2.5 border-t border-slate-100 pt-3 dark:border-white/10">
              <div>
                <label className="text-[11px] font-semibold text-slate-500">Section Spacing ({design.layout.sectionSpacing}px)</label>
                <input type="range" min={6} max={28} value={design.layout.sectionSpacing} onChange={(e) => updateLayout({ sectionSpacing: Number(e.target.value) })} className="w-full accent-indigoBrand" />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-500">Page Margins ({design.layout.pageMarginLeft}mm)</label>
                <input type="range" min={8} max={24} value={design.layout.pageMarginLeft} onChange={(e) => updateLayout({ pageMarginLeft: Number(e.target.value), pageMarginRight: Number(e.target.value) })} className="w-full accent-indigoBrand" />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-500">Corner Radius ({design.layout.borderRadius}px)</label>
                <input type="range" min={0} max={18} value={design.layout.borderRadius} onChange={(e) => updateLayout({ borderRadius: Number(e.target.value) })} className="w-full accent-indigoBrand" />
              </div>
            </div>

            <div className="space-y-2.5 border-t border-slate-100 pt-3 dark:border-white/10">
              <div className="flex items-center gap-1.5 font-bold text-[11px] uppercase tracking-wider text-slate-400">
                <ImageIcon size={13} /> Photo Controls
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <select className="input-field py-1.5 text-xs" value={design.photo.shape} onChange={(e) => onChange({ ...design, photo: { ...design.photo, shape: e.target.value as any } })}>
                  <option value="circle">Circular</option><option value="rounded">Rounded Rect</option><option value="square">Square</option><option value="none">No Photo</option>
                </select>
                <div>
                  <input type="range" min={48} max={110} value={design.photo.size} onChange={(e) => onChange({ ...design, photo: { ...design.photo, size: Number(e.target.value) } })} className="w-full accent-indigoBrand mt-2" />
                </div>
              </div>
              <div className="flex flex-wrap gap-3 text-[11px]">
                <label className="flex items-center gap-1.5 cursor-pointer"><input type="checkbox" checked={design.layout.showSectionIcons} onChange={(e) => updateLayout({ showSectionIcons: e.target.checked })} /> Section Icons</label>
                <label className="flex items-center gap-1.5 cursor-pointer"><input type="checkbox" checked={design.layout.showPageNumbers} onChange={(e) => updateLayout({ showPageNumbers: e.target.checked })} /> Page Numbers</label>
              </div>
              <input className="input-field py-1.5 text-xs" placeholder="Custom Footer Text (optional)" value={design.layout.footerText || ''} onChange={(e) => updateLayout({ footerText: e.target.value })} />
            </div>

            <div className="space-y-2.5 border-t border-slate-100 pt-3 dark:border-white/10">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[11px] uppercase tracking-wider text-slate-400">Visual Chart Block</span>
                <label className="flex items-center gap-1.5 text-[11px] font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(design.layout.chart?.enabled)}
                    onChange={(e) =>
                      updateLayout({
                        chart: {
                          variant: design.layout.chart?.variant && design.layout.chart.variant !== 'none' ? design.layout.chart.variant : 'radar',
                          title: design.layout.chart?.title || 'Competency Profile',
                          placement: design.layout.chart?.placement || (design.layout.columns === 'single' ? 'top' : 'sidebar'),
                          showLegend: true,
                          ...design.layout.chart,
                          enabled: e.target.checked,
                        },
                      })
                    }
                  />
                  Enable
                </label>
              </div>
              {design.layout.chart?.enabled && (
                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      className="input-field py-1.5 text-xs"
                      value={design.layout.chart.variant || 'radar'}
                      onChange={(e) => updateLayout({ chart: { ...design.layout.chart!, variant: e.target.value as any } })}
                    >
                      <option value="radar">Radar / Spider</option>
                      <option value="donut">Donut Ring</option>
                      <option value="gauges">Radial Gauges</option>
                      <option value="hbar">Horizontal Bars</option>
                      <option value="stacked">Stacked Domain</option>
                    </select>
                    <select
                      className="input-field py-1.5 text-xs"
                      value={design.layout.chart.placement || 'sidebar'}
                      onChange={(e) => updateLayout({ chart: { ...design.layout.chart!, placement: e.target.value as any } })}
                    >
                      <option value="sidebar">Sidebar</option>
                      <option value="top">Top Strip</option>
                      <option value="main">Main Column</option>
                    </select>
                  </div>
                  <input
                    className="input-field py-1.5 text-xs"
                    placeholder="Chart Title (e.g., Skill Radar)"
                    value={design.layout.chart.title || ''}
                    onChange={(e) => updateLayout({ chart: { ...design.layout.chart!, title: e.target.value } })}
                  />
                  <p className="text-[10px] text-slate-400">Auto-calculated live from your Skills & proficiency ratings.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {subTab === 'sections' && (
          <div className="space-y-2.5">
            <p className="text-[11px] text-slate-500">Reorder, rename, hide/show, or toggle column placement for each CV section.</p>
            {[...design.sections]
              .sort((a, b) => a.order - b.order)
              .map((sec, idx) => (
                <div key={sec.key} className="rounded-xl border border-slate-200 p-2.5 space-y-2 dark:border-slate-700">
                  <div className="flex items-center gap-1.5">
                    <input
                      className="flex-1 bg-transparent text-xs font-bold focus:outline-none text-midnight dark:text-white"
                      value={sec.title}
                      onChange={(e) => {
                        const next = design.sections.map((s) => (s.key === sec.key ? { ...s, title: e.target.value } : s));
                        onChange({ ...design, sections: next });
                      }}
                    />
                    <button onClick={() => moveSection(idx, -1)} className="p-1 text-slate-400 hover:text-midnight"><ChevronUp size={13} /></button>
                    <button onClick={() => moveSection(idx, 1)} className="p-1 text-slate-400 hover:text-midnight"><ChevronDown size={13} /></button>
                    <button
                      onClick={() => {
                        const next = design.sections.map((s) => (s.key === sec.key ? { ...s, visible: !s.visible } : s));
                        onChange({ ...design, sections: next });
                      }}
                      className="p-1 text-slate-400 hover:text-indigoBrand"
                    >
                      {sec.visible ? <Eye size={13} /> : <EyeOff size={13} className="text-rose-400" />}
                    </button>
                  </div>
                  {design.layout.columns !== 'single' && (
                    <div className="flex gap-1.5 text-[10px]">
                      {(['main', 'sidebar'] as const).map((pl) => (
                        <button
                          key={pl}
                          onClick={() => {
                            const next = design.sections.map((s) => (s.key === sec.key ? { ...s, placement: pl } : s));
                            onChange({ ...design, sections: next });
                          }}
                          className={`rounded px-2 py-0.5 font-semibold capitalize ${
                            sec.placement === pl ? 'bg-indigoBrand text-white' : 'bg-slate-100 text-slate-500 dark:bg-slate-800'
                          }`}
                        >
                          {pl}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
          </div>
        )}
      </div>

      {/* Footer actions */}
      <div className="border-t border-slate-200 p-3 flex gap-2 dark:border-white/10">
        <button onClick={saveAsTheme} className="btn-secondary flex-1 py-2 text-[11px]"><BookmarkPlus size={13} /> Save Theme</button>
        <button onClick={onResetDefault} className="btn-secondary py-2 px-3 text-[11px]" title="Reset to template defaults"><RotateCcw size={13} /></button>
      </div>
    </div>
  );
};
