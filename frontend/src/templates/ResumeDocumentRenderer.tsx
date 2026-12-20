import React, { useMemo } from 'react';
import {
  Award,
  Briefcase,
  Globe,
  GraduationCap,
  Linkedin,
  Github,
  Mail,
  MapPin,
  Phone,
  Sparkles,
  Trophy,
  User,
  FolderGit2,
  ExternalLink,
  Calendar,
} from 'lucide-react';
import { ADDITIONAL_SECTIONS_META } from '@shared/constants';
import type {
  AdditionalSectionKey,
  CustomSection,
  GenericEntryItem,
  ResumeDesignConfig,
  SectionConfigItem,
  SkillDisplayStyle,
  TextRoleStyle,
  UserProfileData,
} from '@shared/types';
import { useGoogleFonts } from '@/hooks/useGoogleFonts';
import { ResumeChartBlock } from '@/templates/ResumeCharts';

interface Props {
  content: UserProfileData;
  design: ResumeDesignConfig;
  className?: string;
  showPageGuides?: boolean;
  isThumbnail?: boolean;
  documentId?: string;
  onSectionClick?: (sectionKey: string) => void;
}

function roleStyleToCss(r: TextRoleStyle, color?: string): React.CSSProperties {
  return {
    fontFamily: `"${r.fontFamily}", Inter, Georgia, sans-serif`,
    fontSize: `${r.fontSize}pt`,
    fontWeight: r.fontWeight,
    fontStyle: r.italic ? 'italic' : 'normal',
    letterSpacing: r.letterSpacing !== undefined ? `${r.letterSpacing}em` : undefined,
    lineHeight: r.lineHeight ?? 1.4,
    textTransform: r.textTransform || 'none',
    textAlign: r.textAlign || undefined,
    textDecoration: r.textDecoration || 'none',
    color,
  };
}

function isLightColor(hex?: string): boolean {
  if (!hex || !hex.startsWith('#')) return true;
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean.padEnd(6, '0');
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 155;
}

function getElevationShadow(level = 0): string | undefined {
  if (level === 1) return '0 2px 10px -2px rgba(15, 23, 42, 0.08), 0 1px 3px rgba(15, 23, 42, 0.05)';
  if (level === 2) return '0 8px 24px -6px rgba(15, 23, 42, 0.14), 0 2px 6px rgba(15, 23, 42, 0.06)';
  if (level >= 3) return '0 16px 40px -10px rgba(15, 23, 42, 0.22), 0 4px 12px rgba(15, 23, 42, 0.08)';
  return undefined;
}

function getBulletPrefix(style: string): string {
  switch (style) {
    case 'circle': return '◦';
    case 'square': return '▪';
    case 'dash': return '—';
    case 'arrow': return '▸';
    case 'check': return '✓';
    case 'none': return '';
    default: return '•';
  }
}

function getSectionIcon(key: string, size = 12, color?: string) {
  const props = { size, style: { color }, strokeWidth: 2 };
  switch (key) {
    case 'summary': return <User {...props} />;
    case 'experience': return <Briefcase {...props} />;
    case 'education': return <GraduationCap {...props} />;
    case 'skills': return <Sparkles {...props} />;
    case 'projects': return <FolderGit2 {...props} />;
    case 'certifications': return <Award {...props} />;
    case 'achievements': return <Trophy {...props} />;
    case 'languages': return <Globe {...props} />;
    default: return <Award {...props} />;
  }
}

function buildBgCss(design: ResumeDesignConfig): React.CSSProperties {
  const { background, colors } = design;
  const baseColor = colors.background || '#FFFFFF';
  if (background.imageUrl) {
    return {
      backgroundColor: baseColor,
      backgroundImage: `linear-gradient(rgba(255,255,255,${1 - (background.opacity ?? 0.15)}), rgba(255,255,255,${1 - (background.opacity ?? 0.15)})), url("${background.imageUrl}")`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
    };
  }
  if (background.type === 'gradient') {
    return {
      backgroundImage: `linear-gradient(${background.gradientAngle ?? 145}deg, ${baseColor} 0%, ${background.gradientEnd || '#F0EDFF'} 100%)`,
    };
  }
  if (background.type === 'pattern') {
    if (background.pattern === 'dots') {
      return {
        backgroundColor: baseColor,
        backgroundImage: `radial-gradient(${colors.border || '#CBD5E1'} 1px, transparent 1px)`,
        backgroundSize: '15px 15px',
      };
    }
    if (background.pattern === 'grid') {
      return {
        backgroundColor: baseColor,
        backgroundImage: `linear-gradient(to right, ${colors.border || '#CBD5E1'}4D 1px, transparent 1px), linear-gradient(to bottom, ${colors.border || '#CBD5E1'}4D 1px, transparent 1px)`,
        backgroundSize: '20px 20px',
      };
    }
    if (background.pattern === 'subtle-diagonal') {
      return {
        backgroundColor: baseColor,
        backgroundImage: `repeating-linear-gradient(45deg, transparent, transparent 11px, ${colors.border || '#CBD5E1'}44 11px, ${colors.border || '#CBD5E1'}44 12px)`,
      };
    }
    if (background.pattern === 'lines') {
      return {
        backgroundColor: baseColor,
        backgroundImage: `repeating-linear-gradient(0deg, transparent, transparent 20px, ${colors.border || '#CBD5E1'}3D 20px, ${colors.border || '#CBD5E1'}3D 21px)`,
      };
    }
  }
  return { backgroundColor: baseColor };
}

export const ResumeDocumentRenderer: React.FC<Props> = ({
  content,
  design,
  className = '',
  showPageGuides = false,
  isThumbnail = false,
  documentId = 'dysonway-cv-sheet',
  onSectionClick,
}) => {
  const { typography, colors, layout, photo } = design;
  const pi = content.personalInfo || ({ otherSocials: [], hiddenFields: [] } as UserProfileData['personalInfo']);
  const hidden = new Set(pi.hiddenFields || []);

  useGoogleFonts([
    typography.name.fontFamily,
    typography.heading.fontFamily,
    typography.subheading.fontFamily,
    typography.sectionHeading.fontFamily,
    typography.jobTitle.fontFamily,
    typography.companyName.fontFamily,
    typography.body.fontFamily,
    typography.date.fontFamily,
  ]);

  const isLandscape = layout.orientation === 'landscape';
  const baseW = layout.paperSize === 'LETTER' ? 816 : 794;
  const baseH = layout.paperSize === 'LETTER' ? 1056 : 1123;
  const pageWidthPx = isLandscape ? baseH : baseW;
  const pageHeightPx = isLandscape ? baseW : baseH;
  const chartCfg = layout.chart;
  const showChart = Boolean(chartCfg?.enabled && chartCfg.variant && chartCfg.variant !== 'none');

  const geometry = layout.visualGeometry || 'standard';
  const graphic = layout.graphicAccent || 'none';
  const entryStyle = layout.entryStyle || 'clean';
  const isPageDark = Boolean(layout.isDarkTheme) || !isLightColor(colors.background);

  const fullName =
    pi.displayName?.trim() ||
    [pi.firstName, pi.middleName, pi.lastName].filter(Boolean).join(' ').trim() ||
    'Your Name';

  const initials = (
    (pi.firstName?.[0] || '') + (pi.lastName?.[0] || pi.firstName?.[1] || '')
  ).toUpperCase() || 'CV';

  const contactItems = useMemo(() => {
    const items: { key: string; icon: React.ReactNode; text: string; href?: string }[] = [];
    const ic = { size: 10, className: 'shrink-0' };
    if (pi.email && !hidden.has('email')) items.push({ key: 'email', icon: <Mail {...ic} />, text: pi.email, href: `mailto:${pi.email}` });
    if (pi.mobile && !hidden.has('mobile')) items.push({ key: 'mobile', icon: <Phone {...ic} />, text: pi.mobile, href: `tel:${pi.mobile}` });
    const loc = [pi.city, pi.state, pi.country].filter(Boolean).join(', ');
    if (loc && !hidden.has('location')) items.push({ key: 'loc', icon: <MapPin {...ic} />, text: loc });
    if (pi.linkedinUrl && !hidden.has('linkedinUrl')) items.push({ key: 'li', icon: <Linkedin {...ic} />, text: pi.linkedinUrl.replace(/^https?:\/\//, ''), href: pi.linkedinUrl.startsWith('http') ? pi.linkedinUrl : `https://${pi.linkedinUrl}` });
    if (pi.githubUrl && !hidden.has('githubUrl')) items.push({ key: 'gh', icon: <Github {...ic} />, text: pi.githubUrl.replace(/^https?:\/\//, ''), href: pi.githubUrl.startsWith('http') ? pi.githubUrl : `https://${pi.githubUrl}` });
    if ((pi.portfolioUrl || pi.website) && !hidden.has('portfolioUrl')) {
      const url = pi.portfolioUrl || pi.website || '';
      items.push({ key: 'web', icon: <ExternalLink {...ic} />, text: url.replace(/^https?:\/\//, ''), href: url.startsWith('http') ? url : `https://${url}` });
    }
    return items;
  }, [pi, hidden]);

  const darkHeaderVariants = new Set([
    'full-banner',
    'diagonal-accent',
    'terminal-bar',
    'asymmetric-photo',
    'arch-wave',
    'gradient-hero',
    'duotone-split',
    'ribbon-banner',
  ]);
  const isHeaderDark =
    layout.headerTextColorOverride
      ? isLightColor(layout.headerTextColorOverride)
      : isPageDark || (!isLightColor(colors.headerBackground) && darkHeaderVariants.has(layout.headerVariant));

  const isTwoCol = layout.columns !== 'single' && layout.sidebarPosition !== 'none' && geometry !== 'swiss-rail';
  const isSidebarDark =
    layout.sidebarTextColorOverride
      ? isLightColor(layout.sidebarTextColorOverride)
      : !isLightColor(colors.sidebarBackground) && isTwoCol;

  const bulletChar = getBulletPrefix(layout.bulletStyle);
  const dividerCss = layout.dividerStyle === 'none' ? 'none' : `1px ${layout.dividerStyle} ${colors.divider || colors.border}`;
  const photoRadius =
    photo.shape === 'circle' ? '9999px' : photo.shape === 'rounded' ? `${Math.max(10, layout.borderRadius)}px` : '4px';

  const renderPhoto = (darkBg = false, sizeOverride?: number) => {
    if (photo.shape === 'none' || !pi.profilePhoto) return null;
    const sz = sizeOverride || photo.size;
    return (
      <img
        src={pi.profilePhoto}
        alt={fullName}
        style={{
          width: `${sz}px`,
          height: `${sz}px`,
          objectFit: 'cover',
          borderRadius: photoRadius,
          border:
            photo.borderWidth > 0
              ? `${Math.max(2, photo.borderWidth)}px solid ${darkBg ? 'rgba(255,255,255,0.85)' : photo.borderColor}`
              : 'none',
          boxShadow: '0 8px 20px -6px rgba(15,23,42,0.3)',
          flexShrink: 0,
        }}
      />
    );
  };

  // Graphic accents rendered cleanly as inline SVG/CSS overlays
  const renderGraphicDecor = () => {
    if (graphic === 'none') return null;
    if (graphic === 'top-stripe-multi') {
      return (
        <div style={{ display: 'flex', height: 8, width: '100%', flexShrink: 0 }}>
          <div style={{ flex: 2, backgroundColor: colors.primary }} />
          <div style={{ flex: 1, backgroundColor: colors.accent }} />
          <div style={{ flex: 1, backgroundColor: colors.secondary }} />
        </div>
      );
    }
    if (graphic === 'corner-geo') {
      return (
        <>
          <div style={{ position: 'absolute', top: 0, right: 0, width: 120, height: 120, background: `linear-gradient(225deg, ${colors.primary}28 50%, transparent 50%)`, pointerEvents: 'none', zIndex: 0 }} />
          <div style={{ position: 'absolute', top: 0, right: 0, width: 64, height: 64, background: `linear-gradient(225deg, ${colors.accent}44 50%, transparent 50%)`, pointerEvents: 'none', zIndex: 0 }} />
          <div style={{ position: 'absolute', bottom: 0, left: 0, width: 88, height: 88, background: `linear-gradient(45deg, ${colors.primary}1F 50%, transparent 50%)`, pointerEvents: 'none', zIndex: 0 }} />
        </>
      );
    }
    if (graphic === 'concentric-rings') {
      return (
        <svg viewBox="0 0 220 220" style={{ position: 'absolute', top: -45, right: -45, width: 220, height: 220, opacity: 0.22, pointerEvents: 'none', zIndex: 0 }}>
          <circle cx="110" cy="110" r="95" fill="none" stroke={colors.accent} strokeWidth="18" />
          <circle cx="110" cy="110" r="62" fill="none" stroke={colors.primary} strokeWidth="10" />
          <circle cx="110" cy="110" r="32" fill={colors.accent} />
        </svg>
      );
    }
    if (graphic === 'gradient-orbs') {
      return (
        <>
          <div style={{ position: 'absolute', top: -60, right: -40, width: 220, height: 220, borderRadius: '9999px', background: `radial-gradient(circle, ${colors.accent}40 0%, transparent 70%)`, pointerEvents: 'none', zIndex: 0 }} />
          <div style={{ position: 'absolute', bottom: -50, left: -40, width: 240, height: 240, borderRadius: '9999px', background: `radial-gradient(circle, ${colors.primary}2E 0%, transparent 70%)`, pointerEvents: 'none', zIndex: 0 }} />
        </>
      );
    }
    if (graphic === 'dot-cluster') {
      return (
        <div
          style={{
            position: 'absolute',
            bottom: 18,
            right: 18,
            width: 88,
            height: 88,
            backgroundImage: `radial-gradient(${colors.primary}55 2px, transparent 2px)`,
            backgroundSize: '12px 12px',
            pointerEvents: 'none',
            zIndex: 0,
          }}
        />
      );
    }
    if (graphic === 'diamond-frame') {
      return (
        <>
          <div style={{ position: 'absolute', inset: 12, border: `1.5px solid ${colors.primary}66`, pointerEvents: 'none', zIndex: 0 }} />
          <div style={{ position: 'absolute', inset: 18, border: `0.75px solid ${colors.accent}99`, pointerEvents: 'none', zIndex: 0 }} />
          <div style={{ position: 'absolute', top: 7, left: 7, width: 10, height: 10, backgroundColor: colors.primary, transform: 'rotate(45deg)', pointerEvents: 'none' }} />
          <div style={{ position: 'absolute', top: 7, right: 7, width: 10, height: 10, backgroundColor: colors.primary, transform: 'rotate(45deg)', pointerEvents: 'none' }} />
          <div style={{ position: 'absolute', bottom: 7, left: 7, width: 10, height: 10, backgroundColor: colors.primary, transform: 'rotate(45deg)', pointerEvents: 'none' }} />
          <div style={{ position: 'absolute', bottom: 7, right: 7, width: 10, height: 10, backgroundColor: colors.primary, transform: 'rotate(45deg)', pointerEvents: 'none' }} />
        </>
      );
    }
    if (graphic === 'side-notch') {
      return (
        <div style={{ position: 'absolute', top: 44, left: 0, width: 10, height: 140, borderRadius: '0 8px 8px 0', background: `linear-gradient(180deg, ${colors.primary}, ${colors.accent})`, pointerEvents: 'none' }} />
      );
    }
    if (graphic === 'blueprint-grid') {
      return (
        <div
          style={{
            position: 'absolute',
            top: 0,
            right: 0,
            width: 190,
            height: 190,
            backgroundImage: `linear-gradient(to right, ${colors.primary}22 1px, transparent 1px), linear-gradient(to bottom, ${colors.primary}22 1px, transparent 1px)`,
            backgroundSize: '18px 18px',
            maskImage: 'radial-gradient(circle at top right, black 30%, transparent 78%)',
            WebkitMaskImage: 'radial-gradient(circle at top right, black 30%, transparent 78%)',
            pointerEvents: 'none',
          }}
        />
      );
    }
    return null;
  };

  // Section heading component implementing all 10 distinct heading styles
  const renderSectionHeading = (sec: SectionConfigItem, indexNum: number, inSidebar = false) => {
    const titleColor = inSidebar
      ? layout.sidebarTextColorOverride || (isSidebarDark ? '#FFFFFF' : colors.primary)
      : isPageDark
      ? colors.accent
      : colors.primary;
    const ruleColor =
      inSidebar && isSidebarDark
        ? 'rgba(255,255,255,0.28)'
        : isPageDark
        ? 'rgba(255,255,255,0.18)'
        : colors.divider || colors.border;

    const textStyle: React.CSSProperties = {
      ...roleStyleToCss(typography.sectionHeading, titleColor),
      display: 'inline-flex',
      alignItems: 'center',
      gap: 6,
      margin: 0,
    };
    const showIcon = layout.showSectionIcons && layout.iconStyle !== 'none';
    const numStr = String(indexNum + 1).padStart(2, '0');

    const wrapperStyle: React.CSSProperties = {
      marginBottom: 8,
      textAlign: layout.headingAlignment,
      cursor: onSectionClick ? 'pointer' : undefined,
      position: 'relative',
    };

    if (geometry === 'ribbon-numbered' && !inSidebar) {
      return (
        <div style={{ ...wrapperStyle, display: 'flex', alignItems: 'baseline', gap: 10, borderBottom: `1.5px solid ${ruleColor}`, paddingBottom: 4 }} onClick={() => onSectionClick?.(sec.key)}>
          <span style={{ fontFamily: `"${typography.name.fontFamily}", sans-serif`, fontSize: '18pt', fontWeight: 800, color: `${colors.primary}45`, lineHeight: 0.9 }}>
            {numStr}
          </span>
          <h3 style={textStyle}>{sec.title}</h3>
        </div>
      );
    }

    switch (layout.headingStyle) {
      case 'double-rule':
        return (
          <div style={{ ...wrapperStyle, borderTop: `1.5px solid ${ruleColor}`, borderBottom: `1.5px solid ${ruleColor}`, padding: '4px 0' }} onClick={() => onSectionClick?.(sec.key)}>
            <h3 style={textStyle}>
              {showIcon && getSectionIcon(sec.key, 11, titleColor)}
              {sec.title}
            </h3>
          </div>
        );
      case 'left-bar':
        return (
          <div style={{ ...wrapperStyle, borderLeft: `4px solid ${inSidebar && isSidebarDark ? colors.accent : colors.primary}`, paddingLeft: 8 }} onClick={() => onSectionClick?.(sec.key)}>
            <h3 style={textStyle}>
              {showIcon && getSectionIcon(sec.key, 11, titleColor)}
              {sec.title}
            </h3>
          </div>
        );
      case 'pill-tag':
        return (
          <div style={wrapperStyle} onClick={() => onSectionClick?.(sec.key)}>
            <h3
              style={{
                ...textStyle,
                backgroundColor: inSidebar && isSidebarDark ? 'rgba(255,255,255,0.18)' : isPageDark ? `${colors.accent}28` : layout.sectionBadgeColor || `${colors.primary}1A`,
                color: inSidebar && isSidebarDark ? '#FFFFFF' : isPageDark ? '#FFFFFF' : colors.primary,
                padding: '3.5px 11px',
                borderRadius: 999,
                fontSize: `${Math.max(7.2, typography.sectionHeading.fontSize - 0.6)}pt`,
              }}
            >
              {showIcon && getSectionIcon(sec.key, 10, inSidebar && isSidebarDark ? '#FFFFFF' : isPageDark ? '#FFFFFF' : colors.primary)}
              {sec.title}
            </h3>
          </div>
        );
      case 'numbered':
        return (
          <div style={{ ...wrapperStyle, borderBottom: `1.5px solid ${ruleColor}`, paddingBottom: 4, display: 'flex', alignItems: 'center', gap: 7 }} onClick={() => onSectionClick?.(sec.key)}>
            <span style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: '7.4pt', fontWeight: 700, padding: '1px 5px', borderRadius: 4, backgroundColor: `${colors.primary}22`, color: inSidebar && isSidebarDark ? '#FFFFFF' : colors.primary }}>
              {numStr}
            </span>
            <h3 style={textStyle}>{sec.title}</h3>
          </div>
        );
      case 'boxed-filled':
        return (
          <div
            style={{
              ...wrapperStyle,
              backgroundColor: inSidebar && isSidebarDark ? 'rgba(255,255,255,0.16)' : isPageDark ? `${colors.primary}38` : colors.primary,
              padding: '4px 10px',
              borderRadius: Math.min(6, Math.max(2, layout.borderRadius)),
            }}
            onClick={() => onSectionClick?.(sec.key)}
          >
            <h3 style={{ ...textStyle, color: '#FFFFFF' }}>
              {showIcon && getSectionIcon(sec.key, 11, '#FFFFFF')}
              {sec.title}
            </h3>
          </div>
        );
      case 'small-caps-rule':
        return (
          <div style={{ ...wrapperStyle, display: 'flex', alignItems: 'center', gap: 8 }} onClick={() => onSectionClick?.(sec.key)}>
            <h3 style={{ ...textStyle, whiteSpace: 'nowrap', letterSpacing: '0.13em' }}>{sec.title}</h3>
            <div style={{ flex: 1, height: 1.5, backgroundColor: ruleColor }} />
          </div>
        );
      case 'icon-badge':
        return (
          <div style={{ ...wrapperStyle, display: 'flex', alignItems: 'center', gap: 7 }} onClick={() => onSectionClick?.(sec.key)}>
            <span
              style={{
                width: 22,
                height: 22,
                borderRadius: Math.min(8, Math.max(4, layout.borderRadius)),
                backgroundColor: inSidebar && isSidebarDark ? 'rgba(255,255,255,0.2)' : colors.primary,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 2px 6px rgba(15,23,42,0.16)',
              }}
            >
              {getSectionIcon(sec.key, 11, '#FFFFFF')}
            </span>
            <h3 style={textStyle}>{sec.title}</h3>
          </div>
        );
      case 'dotted-tail':
        return (
          <div style={{ ...wrapperStyle, display: 'flex', alignItems: 'center', gap: 8 }} onClick={() => onSectionClick?.(sec.key)}>
            <h3 style={{ ...textStyle, whiteSpace: 'nowrap' }}>{sec.title}</h3>
            <div style={{ flex: 1, borderBottom: `2px dotted ${ruleColor}` }} />
          </div>
        );
      case 'clean-uppercase':
        return (
          <div style={wrapperStyle} onClick={() => onSectionClick?.(sec.key)}>
            <h3 style={{ ...textStyle, letterSpacing: '0.16em' }}>{sec.title}</h3>
          </div>
        );
      default:
        return (
          <div style={{ ...wrapperStyle, borderBottom: `2.5px solid ${inSidebar && isSidebarDark ? colors.accent : colors.primary}`, paddingBottom: 3 }} onClick={() => onSectionClick?.(sec.key)}>
            <h3 style={textStyle}>
              {showIcon && getSectionIcon(sec.key, 11, titleColor)}
              {sec.title}
            </h3>
          </div>
        );
    }
  };

  // Render skill collection across all 6 visual modes
  const renderSkills = (inSidebar = false) => {
    const skills = (content.skills || []).filter((s) => !s.hidden && s.name);
    if (!skills.length) return null;
    const textCol = inSidebar && isSidebarDark ? '#F1F5F9' : isPageDark ? '#E2E8F0' : colors.body;
    const headingCol = inSidebar && isSidebarDark ? '#FFFFFF' : isPageDark ? '#FFFFFF' : colors.heading;
    const mutedCol = inSidebar && isSidebarDark ? 'rgba(255,255,255,0.72)' : isPageDark ? '#94A3B8' : colors.muted;
    const styleMode: SkillDisplayStyle = layout.skillDisplayStyle || 'tags';
    const barFill = inSidebar && isSidebarDark ? colors.accent : isPageDark ? colors.accent : colors.primary;

    const grouped: Record<string, typeof skills> = {};
    skills.forEach((s) => {
      const cat = s.category || 'Core Skills';
      grouped[cat] = grouped[cat] || [];
      grouped[cat].push(s);
    });

    if (styleMode === 'bars' || styleMode === 'percentages') {
      return (
        <div className="space-y-1.5">
          {skills.map((s) => {
            const pct = s.proficiencyPercent ?? (s.proficiencyLevel === 'Expert' || s.proficiencyLevel === 'Master' ? 92 : s.proficiencyLevel === 'Advanced' ? 80 : s.proficiencyLevel === 'Intermediate' ? 64 : 44);
            return (
              <div key={s.id}>
                <div className="flex justify-between items-baseline mb-0.5">
                  <span style={{ ...roleStyleToCss(typography.body, textCol), fontWeight: 600, fontSize: `${Math.max(7.2, typography.body.fontSize - 0.5)}pt` }}>{s.name}</span>
                  {styleMode === 'percentages' && <span style={{ ...roleStyleToCss(typography.date, mutedCol), fontSize: '6.9pt' }}>{pct}%</span>}
                </div>
                <div style={{ height: 5, borderRadius: 99, backgroundColor: inSidebar && isSidebarDark ? 'rgba(255,255,255,0.18)' : isPageDark ? 'rgba(255,255,255,0.12)' : `${colors.primary}1F`, overflow: 'hidden' }}>
                  <div style={{ width: `${pct}%`, height: '100%', borderRadius: 99, background: `linear-gradient(90deg, ${barFill}, ${colors.accent})` }} />
                </div>
              </div>
            );
          })}
        </div>
      );
    }

    if (styleMode === 'dots') {
      return (
        <div className="space-y-1.5">
          {skills.map((s) => {
            const filled = s.proficiencyLevel === 'Expert' || s.proficiencyLevel === 'Master' ? 5 : s.proficiencyLevel === 'Advanced' ? 4 : s.proficiencyLevel === 'Intermediate' ? 3 : 2;
            return (
              <div key={s.id} className="flex items-center justify-between gap-2">
                <span style={{ ...roleStyleToCss(typography.body, textCol), fontSize: `${Math.max(7.3, typography.body.fontSize - 0.4)}pt`, fontWeight: 500 }}>{s.name}</span>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <span
                      key={i}
                      style={{
                        width: 6.5,
                        height: 6.5,
                        borderRadius: 99,
                        backgroundColor: i <= filled ? barFill : inSidebar && isSidebarDark ? 'rgba(255,255,255,0.2)' : isPageDark ? 'rgba(255,255,255,0.14)' : `${colors.border}`,
                      }}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      );
    }

    if (styleMode === 'grouped-list') {
      return (
        <div className="space-y-1.5">
          {Object.entries(grouped).map(([cat, list]) => (
            <div key={cat} style={{ ...roleStyleToCss(typography.body, textCol), fontSize: `${Math.max(7.4, typography.body.fontSize - 0.3)}pt` }}>
              <span style={{ fontWeight: 700, color: headingCol }}>{cat}: </span>
              <span>{list.map((x) => x.name).join(', ')}</span>
            </div>
          ))}
        </div>
      );
    }

    if (styleMode === 'compact-inline') {
      return (
        <p style={{ ...roleStyleToCss(typography.body, textCol), margin: 0 }}>
          {skills.map((s) => s.name).join('  •  ')}
        </p>
      );
    }

    return (
      <div className="flex flex-wrap gap-1.5">
        {skills.map((s) => (
          <span
            key={s.id}
            style={{
              fontFamily: `"${typography.body.fontFamily}", Inter, sans-serif`,
              fontSize: `${Math.max(7, typography.body.fontSize - 0.6)}pt`,
              fontWeight: 600,
              padding: '2.5px 8px',
              borderRadius: Math.min(999, Math.max(4, layout.borderRadius)),
              backgroundColor: inSidebar && isSidebarDark ? 'rgba(255,255,255,0.14)' : isPageDark ? `${colors.primary}30` : `${colors.primary}16`,
              border: `1px solid ${inSidebar && isSidebarDark ? 'rgba(255,255,255,0.28)' : isPageDark ? `${colors.accent}44` : `${colors.primary}30`}`,
              color: inSidebar && isSidebarDark ? '#FFFFFF' : isPageDark ? '#F1F5F9' : colors.heading,
            }}
          >
            {s.name}
          </span>
        ))}
      </div>
    );
  };

  // Entry card wrapper for 8 distinct Material/editorial entry layouts
  const getEntryContainerStyle = (inSidebar = false): React.CSSProperties => {
    if (inSidebar) return {};
    const elev = getElevationShadow(layout.cardElevation ?? (entryStyle === 'elevated-card' ? 2 : 0));
    const surfaceBg = isPageDark ? 'rgba(255,255,255,0.05)' : '#FFFFFF';
    const tintedBg = isPageDark ? 'rgba(255,255,255,0.06)' : `${colors.primary}09`;
    const r = Math.max(4, layout.borderRadius);

    switch (entryStyle) {
      case 'elevated-card':
        return {
          backgroundColor: design.background.transparentSections ? 'transparent' : surfaceBg,
          borderRadius: r,
          padding: '10px 12px',
          boxShadow: elev || getElevationShadow(1),
          border: `1px solid ${isPageDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.06)'}`,
        };
      case 'left-accent-card':
        return {
          backgroundColor: tintedBg,
          borderLeft: `4px solid ${colors.primary}`,
          borderRadius: `0 ${r}px ${r}px 0`,
          padding: '8px 12px',
        };
      case 'outlined-card':
        return {
          border: `1.5px solid ${colors.border}`,
          borderRadius: r,
          padding: '9px 12px',
        };
      case 'tinted-band':
        return {
          backgroundColor: tintedBg,
          borderRadius: r,
          padding: '8px 11px',
        };
      case 'compact-ruled':
        return {
          borderBottom: `1px solid ${colors.border}`,
          paddingBottom: 7,
        };
      default:
        return {};
    }
  };

  const renderSectionBody = (key: string, inSidebar = false) => {
    const bodyCol = inSidebar && isSidebarDark ? '#E2E8F0' : isPageDark ? '#CBD5E1' : colors.body;
    const headingCol = inSidebar && isSidebarDark ? '#FFFFFF' : isPageDark ? '#FFFFFF' : colors.heading;
    const mutedCol = inSidebar && isSidebarDark ? 'rgba(255,255,255,0.72)' : isPageDark ? '#94A3B8' : colors.muted;
    const linkCol = inSidebar && isSidebarDark ? '#E0E7FF' : isPageDark ? colors.accent : colors.link;
    const entryBox = getEntryContainerStyle(inSidebar);
    const isTimeline = (layout.archetype === 'timeline-vertical' || geometry === 'timeline-spine' || entryStyle === 'timeline-node') && !inSidebar;
    const isDateCol = entryStyle === 'date-column' && !inSidebar;

    if (key === 'summary') {
      const s = content.summary || ({} as UserProfileData['summary']);
      const text = s.detailedSummary || s.shortSummary || s.careerObjective;
      if (!text) return null;
      if (geometry === 'magazine-quote' && !inSidebar) {
        return (
          <blockquote style={{ margin: 0, padding: '8px 14px', borderLeft: `4px solid ${colors.primary}`, backgroundColor: isPageDark ? 'rgba(255,255,255,0.05)' : `${colors.primary}0B`, borderRadius: `0 ${Math.max(4, layout.borderRadius)}px ${Math.max(4, layout.borderRadius)}px 0`, fontStyle: 'italic', ...roleStyleToCss(typography.body, bodyCol) }}>
            “{text}”
          </blockquote>
        );
      }
      return (
        <div style={entryBox}>
          <p style={{ ...roleStyleToCss(typography.body, bodyCol), margin: 0 }}>{text}</p>
          {s.keyStrengths && s.keyStrengths.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {s.keyStrengths.map((st, idx) => (
                <span key={idx} style={{ fontSize: '7.1pt', fontWeight: 600, color: inSidebar && isSidebarDark ? '#fff' : isPageDark ? colors.accent : colors.primary, backgroundColor: isPageDark ? `${colors.primary}30` : `${colors.primary}15`, padding: '2px 7px', borderRadius: 999 }}>
                  {st}
                </span>
              ))}
            </div>
          )}
        </div>
      );
    }

    if (key === 'experience') {
      const items = (content.experiences || []).filter((e) => !e.hidden);
      if (!items.length) return null;
      return (
        <div className="space-y-2.5" style={isTimeline ? { borderLeft: `2.5px solid ${colors.primary}55`, paddingLeft: 16, position: 'relative' } : undefined}>
          {items.map((exp) => {
            const dates = [
              [exp.startMonth?.slice(0, 3), exp.startYear].filter(Boolean).join(' '),
              exp.currentlyWorking ? 'Present' : [exp.endMonth?.slice(0, 3), exp.endYear].filter(Boolean).join(' '),
            ]
              .filter(Boolean)
              .join(' – ');
            const bullets = [...(exp.achievements || []), ...(exp.customBullets || []), ...(exp.projectContributions || [])].filter(Boolean);

            return (
              <div key={exp.id} className="cv-avoid-break" style={{ ...entryBox, position: 'relative' }}>
                {isTimeline && (
                  <span
                    style={{
                      position: 'absolute',
                      left: -23.5,
                      top: 6,
                      width: 12,
                      height: 12,
                      borderRadius: 99,
                      backgroundColor: colors.primary,
                      border: `2.5px solid ${colors.background || '#FFFFFF'}`,
                      boxShadow: `0 0 0 2px ${colors.primary}40`,
                    }}
                  />
                )}
                <div style={isDateCol ? { display: 'flex', gap: 14, alignItems: 'flex-start' } : undefined}>
                  {isDateCol && (
                    <div style={{ width: 92, flexShrink: 0, paddingTop: 1 }}>
                      <span style={{ ...roleStyleToCss(typography.date, colors.primary), fontWeight: 700, display: 'block' }}>{dates}</span>
                      {exp.location && <span style={{ ...roleStyleToCss(typography.date, mutedCol), fontSize: '6.9pt' }}>{exp.location}</span>}
                    </div>
                  )}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div style={roleStyleToCss(typography.jobTitle, headingCol)}>{exp.jobTitle || 'Job Title'}</div>
                        <div style={roleStyleToCss(typography.companyName, inSidebar && isSidebarDark ? colors.accent : isPageDark ? colors.accent : colors.primary)}>
                          {[exp.companyName, !isDateCol ? exp.location : '', exp.workArrangement].filter(Boolean).join(' • ')}
                        </div>
                      </div>
                      {!isDateCol && dates && (
                        <span style={{ ...roleStyleToCss(typography.date, mutedCol), whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center', gap: 3, ...(entryStyle === 'elevated-card' || entryStyle === 'left-accent-card' ? { backgroundColor: `${colors.primary}15`, color: isPageDark ? colors.accent : colors.primary, padding: '1.5px 6px', borderRadius: 999, fontWeight: 600, fontSize: '7pt' } : {}) }}>
                          {layout.showSectionIcons && layout.archetype === 'tech-terminal' && <Calendar size={9} />}
                          {dates}
                        </span>
                      )}
                    </div>
                    {exp.responsibilities && (
                      <p style={{ ...roleStyleToCss(typography.body, bodyCol), margin: '3px 0 2px' }}>{exp.responsibilities}</p>
                    )}
                    {bullets.length > 0 && (
                      <ul style={{ margin: '3px 0 0', padding: 0, listStyle: 'none' }}>
                        {bullets.map((b, bi) => (
                          <li key={bi} style={{ ...roleStyleToCss(typography.body, bodyCol), display: 'flex', gap: 5, marginBottom: 2 }}>
                            {bulletChar && <span style={{ color: inSidebar && isSidebarDark ? colors.accent : isPageDark ? colors.accent : colors.primary, fontWeight: 700, flexShrink: 0 }}>{bulletChar}</span>}
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                    {exp.technologiesUsed && exp.technologiesUsed.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        {exp.technologiesUsed.slice(0, 8).map((t, ti) => (
                          <span key={ti} style={{ fontSize: '6.6pt', fontFamily: layout.archetype.startsWith('tech') ? '"JetBrains Mono", monospace' : undefined, color: mutedCol, backgroundColor: isPageDark ? 'rgba(255,255,255,0.08)' : `${colors.border}55`, padding: '1px 5px', borderRadius: 3 }}>
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      );
    }

    if (key === 'education') {
      const items = (content.education || []).filter((e) => !e.hidden);
      if (!items.length) return null;
      return (
        <div className="space-y-2">
          {items.map((edu) => {
            const dates = [edu.startDate, edu.currentlyStudying ? 'Present' : edu.endDate].filter(Boolean).join(' – ');
            return (
              <div key={edu.id} className="cv-avoid-break" style={entryBox}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div style={roleStyleToCss(typography.jobTitle, headingCol)}>
                      {[edu.degree, edu.specialization || edu.course].filter(Boolean).join(' in ')}
                    </div>
                    <div style={roleStyleToCss(typography.companyName, mutedCol)}>
                      {[edu.institutionName, edu.location].filter(Boolean).join(' • ')}
                    </div>
                  </div>
                  {dates && <span style={{ ...roleStyleToCss(typography.date, mutedCol), whiteSpace: 'nowrap' }}>{dates}</span>}
                </div>
                {(edu.cgpa || edu.grade || edu.percentage) && (
                  <div style={{ ...roleStyleToCss(typography.body, bodyCol), marginTop: 2, fontSize: `${Math.max(7.4, typography.body.fontSize - 0.4)}pt` }}>
                    {edu.cgpa ? `CGPA: ${edu.cgpa}${edu.maxGrade ? ` / ${edu.maxGrade}` : ''}` : edu.percentage ? `Score: ${edu.percentage}%` : `Grade: ${edu.grade}`}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      );
    }

    if (key === 'skills') return renderSkills(inSidebar);

    if (key === 'projects') {
      const items = (content.projects || []).filter((p) => !p.hidden);
      if (!items.length) return null;
      return (
        <div className="space-y-2">
          {items.map((p) => (
            <div key={p.id} className="cv-avoid-break" style={entryBox}>
              <div className="flex items-start justify-between gap-2">
                <div style={roleStyleToCss(typography.jobTitle, headingCol)}>
                  {p.name}
                  {p.role && <span style={{ fontWeight: 400, color: mutedCol }}> — {p.role}</span>}
                </div>
                {(p.projectUrl || p.githubUrl) && !isThumbnail && (
                  <a href={p.projectUrl || p.githubUrl} style={{ ...roleStyleToCss(typography.date, linkCol), textDecoration: 'underline' }}>Link</a>
                )}
              </div>
              {p.description && <p style={{ ...roleStyleToCss(typography.body, bodyCol), margin: '2px 0' }}>{p.description}</p>}
              {p.technologies?.length > 0 && (
                <div style={{ fontSize: '7pt', color: mutedCol, marginTop: 2 }}>
                  <strong>Stack:</strong> {p.technologies.join(', ')}
                </div>
              )}
            </div>
          ))}
        </div>
      );
    }

    if (key === 'certifications') {
      const items = (content.certifications || []).filter((c) => !c.hidden);
      if (!items.length) return null;
      return (
        <div className="space-y-1.5">
          {items.map((c) => (
            <div key={c.id} className="cv-avoid-break">
              <div style={{ ...roleStyleToCss(typography.jobTitle, headingCol), fontSize: `${Math.max(7.6, typography.jobTitle.fontSize - 1)}pt` }}>{c.name}</div>
              <div style={{ ...roleStyleToCss(typography.date, mutedCol) }}>{[c.issuingOrganization, c.issueDate].filter(Boolean).join(' • ')}</div>
            </div>
          ))}
        </div>
      );
    }

    if (key === 'achievements') {
      const items = (content.achievements || []).filter((a) => !a.hidden);
      if (!items.length) return null;
      return (
        <div className="space-y-1.5">
          {items.map((a) => (
            <div key={a.id} className="cv-avoid-break" style={{ display: 'flex', gap: 5 }}>
              {bulletChar && <span style={{ color: inSidebar && isSidebarDark ? colors.accent : colors.primary, fontWeight: 700 }}>{bulletChar}</span>}
              <div style={roleStyleToCss(typography.body, bodyCol)}>
                <strong style={{ color: headingCol }}>{a.title}</strong>
                {a.issuingOrganization ? ` (${a.issuingOrganization})` : ''}
                {a.date ? ` • ${a.date}` : ''}
                {a.description ? ` — ${a.description}` : ''}
              </div>
            </div>
          ))}
        </div>
      );
    }

    if (key === 'languages') {
      const items = (content.languages || []).filter((l) => !l.hidden);
      if (!items.length) return null;
      return (
        <div className="space-y-1">
          {items.map((l) => (
            <div key={l.id} className="flex justify-between items-baseline gap-2" style={roleStyleToCss(typography.body, bodyCol)}>
              <span style={{ fontWeight: 600, color: headingCol }}>{l.language}</span>
              <span style={{ ...roleStyleToCss(typography.date, mutedCol), fontSize: '7.2pt' }}>{l.native ? 'Native' : l.overallProficiency || 'Proficient'}</span>
            </div>
          ))}
        </div>
      );
    }

    if (content.additionalSections && key in content.additionalSections) {
      const list = (content.additionalSections[key as AdditionalSectionKey] || []).filter((x: GenericEntryItem) => !x.hidden);
      if (!list.length) return null;
      return (
        <div className="space-y-1.5">
          {list.map((entry) => (
            <div key={entry.id} className="cv-avoid-break">
              <div className="flex justify-between gap-2">
                <div style={{ ...roleStyleToCss(typography.jobTitle, headingCol), fontSize: `${Math.max(7.8, typography.jobTitle.fontSize - 0.8)}pt` }}>{entry.title}</div>
                {(entry.startDate || entry.endDate) && <span style={roleStyleToCss(typography.date, mutedCol)}>{[entry.startDate, entry.current ? 'Present' : entry.endDate].filter(Boolean).join('–')}</span>}
              </div>
              {entry.organization && <div style={roleStyleToCss(typography.companyName, mutedCol)}>{entry.organization}</div>}
              {entry.description && <p style={{ ...roleStyleToCss(typography.body, bodyCol), margin: '2px 0 0' }}>{entry.description}</p>}
            </div>
          ))}
        </div>
      );
    }

    const customSec: CustomSection | undefined = (content.customSections || []).find((cs) => `custom:${cs.id}` === key || cs.id === key);
    if (customSec && !customSec.hidden) {
      return (
        <div className="space-y-1.5">
          {customSec.fields?.filter((f) => f.value !== undefined && f.value !== '').map((f) => (
            <div key={f.id} style={roleStyleToCss(typography.body, bodyCol)}>
              <strong style={{ color: headingCol }}>{f.label}: </strong>
              <span>{Array.isArray(f.value) ? f.value.join(', ') : String(f.value)}</span>
            </div>
          ))}
          {customSec.entries?.filter((e) => !e.hidden).map((entry) => (
            <div key={entry.id}>
              <div style={{ ...roleStyleToCss(typography.jobTitle, headingCol), fontSize: '9pt' }}>{entry.title}</div>
              {entry.description && <p style={{ ...roleStyleToCss(typography.body, bodyCol), margin: 0 }}>{entry.description}</p>}
            </div>
          ))}
        </div>
      );
    }

    return null;
  };

  const effectiveSections = useMemo(() => {
    const base = [...(design.sections || [])].sort((a, b) => a.order - b.order);
    const knownKeys = new Set(base.map((s) => s.key));
    for (const meta of ADDITIONAL_SECTIONS_META) {
      const entries = content.additionalSections?.[meta.key];
      if (entries && entries.length > 0 && !knownKeys.has(meta.key)) {
        base.push({ key: meta.key, title: content.sectionMeta?.[meta.key]?.customTitle || meta.label, visible: !content.sectionMeta?.[meta.key]?.hidden, placement: isTwoCol ? meta.defaultPlacement : 'main', order: base.length + 10 });
      }
    }
    for (const cs of content.customSections || []) {
      const k = `custom:${cs.id}`;
      if (!cs.hidden && !knownKeys.has(k)) {
        base.push({ key: k, title: cs.title, visible: true, placement: isTwoCol && cs.placement === 'sidebar' ? 'sidebar' : 'main', order: base.length + 20 });
      }
    }
    return base.filter((s) => s.visible);
  }, [design.sections, content.additionalSections, content.customSections, content.sectionMeta, isTwoCol]);

  const hasSectionData = (key: string): boolean => {
    if (key === 'summary') return !!(content.summary?.detailedSummary || content.summary?.shortSummary || content.summary?.careerObjective);
    if (key === 'experience') return (content.experiences || []).some((e) => !e.hidden);
    if (key === 'education') return (content.education || []).some((e) => !e.hidden);
    if (key === 'skills') return (content.skills || []).some((s) => !s.hidden && s.name);
    if (key === 'projects') return (content.projects || []).some((p) => !p.hidden);
    if (key === 'certifications') return (content.certifications || []).some((c) => !c.hidden);
    if (key === 'achievements') return (content.achievements || []).some((a) => !a.hidden);
    if (key === 'languages') return (content.languages || []).some((l) => !l.hidden);
    if (content.additionalSections && key in content.additionalSections) return (content.additionalSections[key as AdditionalSectionKey] || []).some((x) => !x.hidden);
    const cs = (content.customSections || []).find((c) => `custom:${c.id}` === key || c.id === key);
    if (cs) return !cs.hidden && ((cs.fields?.length || 0) > 0 || (cs.entries?.length || 0) > 0);
    return false;
  };

  const mainSections = (isTwoCol ? effectiveSections.filter((s) => s.placement !== 'sidebar') : effectiveSections).filter((s) => hasSectionData(s.key));
  const sidebarSections = isTwoCol ? effectiveSections.filter((s) => s.placement === 'sidebar' && hasSectionData(s.key)) : [];

  const renderContact = (darkBg = false, vertical = false, center = false) => (
    <div
      className={vertical ? 'flex flex-col gap-1.5' : 'flex flex-wrap gap-x-3.5 gap-y-1'}
      style={{ justifyContent: !vertical && center ? 'center' : 'flex-start', marginTop: 8 }}
    >
      {contactItems.map((item) => {
        const inner = (
          <span
            style={{
              ...roleStyleToCss(typography.date, darkBg ? 'rgba(255,255,255,0.9)' : isPageDark ? '#CBD5E1' : colors.muted),
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4.5,
              fontSize: `${Math.max(7.1, typography.date.fontSize)}pt`,
            }}
          >
            {layout.iconStyle !== 'none' && <span style={{ color: darkBg ? 'rgba(255,255,255,0.88)' : colors.icon }}>{item.icon}</span>}
            <span>{item.text}</span>
          </span>
        );
        return item.href && !isThumbnail ? <a key={item.key} href={item.href}>{inner}</a> : <span key={item.key}>{inner}</span>;
      })}
    </div>
  );

  // Header Renderer across all 16 header treatments
  const renderHeader = () => {
    const padX = `${layout.pageMarginLeft}mm`;
    const titleColor = layout.headerTextColorOverride || (isHeaderDark ? '#FFFFFF' : isPageDark ? '#FFFFFF' : colors.heading);
    const subColor = isHeaderDark ? 'rgba(255,255,255,0.88)' : isPageDark ? colors.accent : colors.primary;
    const hBgGrad = layout.headerGradientEnd
      ? `linear-gradient(135deg, ${colors.headerBackground || colors.primary} 0%, ${layout.headerGradientEnd} 100%)`
      : colors.headerBackground || colors.primary;

    if (layout.headerVariant === 'sidebar-embedded') return null;

    if (layout.headerVariant === 'arch-wave') {
      return (
        <div style={{ position: 'relative', background: hBgGrad, padding: `${layout.headerHeight + 4}px ${padX} 34px`, zIndex: 1 }}>
          <div className="flex items-center justify-between gap-4 relative z-10">
            <div className="flex-1">
              <h1 style={{ ...roleStyleToCss(typography.name, titleColor), margin: 0 }}>{fullName}</h1>
              {pi.professionalTitle && <div style={{ ...roleStyleToCss(typography.subheading, 'rgba(255,255,255,0.92)'), marginTop: 3 }}>{pi.professionalTitle}</div>}
              {renderContact(true)}
            </div>
            {renderPhoto(true, photo.size + 8)}
          </div>
          <svg viewBox="0 0 800 42" preserveAspectRatio="none" style={{ position: 'absolute', bottom: -1, left: 0, width: '100%', height: 28 }}>
            <path d="M0,18 C220,48 520,-10 800,24 L800,42 L0,42 Z" fill={colors.background || '#FFFFFF'} />
          </svg>
        </div>
      );
    }

    if (layout.headerVariant === 'gradient-hero' || layout.headerVariant === 'full-banner' || layout.headerVariant === 'asymmetric-photo') {
      return (
        <div style={{ background: hBgGrad, padding: `${layout.headerHeight + 2}px ${padX}`, position: 'relative', zIndex: 1 }}>
          <div className="flex items-center justify-between gap-5">
            {layout.headerVariant === 'asymmetric-photo' && renderPhoto(isHeaderDark, photo.size + 10)}
            <div className="flex-1">
              <h1 style={{ ...roleStyleToCss(typography.name, titleColor), margin: 0 }}>{fullName}</h1>
              {pi.professionalTitle && <div style={{ ...roleStyleToCss(typography.subheading, subColor), marginTop: 3 }}>{pi.professionalTitle}</div>}
              {renderContact(isHeaderDark)}
            </div>
            {layout.headerVariant !== 'asymmetric-photo' && renderPhoto(isHeaderDark)}
          </div>
        </div>
      );
    }

    if (layout.headerVariant === 'duotone-split') {
      return (
        <div style={{ display: 'flex', position: 'relative', zIndex: 1 }}>
          <div style={{ flex: 1.5, background: hBgGrad, padding: `${layout.headerHeight + 4}px ${padX}` }}>
            <h1 style={{ ...roleStyleToCss(typography.name, '#FFFFFF'), margin: 0 }}>{fullName}</h1>
            {pi.professionalTitle && <div style={{ ...roleStyleToCss(typography.subheading, 'rgba(255,255,255,0.9)'), marginTop: 4 }}>{pi.professionalTitle}</div>}
          </div>
          <div style={{ flex: 1, backgroundColor: colors.accent, padding: `${layout.headerHeight}px 18px`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
            <div>{renderContact(true, true)}</div>
            {renderPhoto(true, 62)}
          </div>
        </div>
      );
    }

    if (layout.headerVariant === 'ribbon-banner') {
      return (
        <div style={{ padding: `18px ${padX} 12px`, position: 'relative', zIndex: 1 }}>
          <div style={{ background: hBgGrad, borderRadius: Math.max(12, layout.borderRadius), padding: `${layout.headerHeight - 2}px 22px`, boxShadow: getElevationShadow(2), display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
            <div className="flex-1">
              <h1 style={{ ...roleStyleToCss(typography.name, '#FFFFFF'), margin: 0 }}>{fullName}</h1>
              {pi.professionalTitle && <div style={{ ...roleStyleToCss(typography.subheading, 'rgba(255,255,255,0.9)'), marginTop: 2 }}>{pi.professionalTitle}</div>}
              {renderContact(true)}
            </div>
            {renderPhoto(true)}
          </div>
        </div>
      );
    }

    if (layout.headerVariant === 'floating-card') {
      return (
        <div style={{ padding: `18px ${padX} 8px`, position: 'relative', zIndex: 1 }}>
          <div style={{ backgroundColor: isPageDark ? '#1E293B' : '#FFFFFF', borderRadius: Math.max(12, layout.borderRadius), padding: '18px 22px', boxShadow: getElevationShadow(2), borderTop: `5px solid ${colors.primary}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
            <div className="flex-1">
              <h1 style={{ ...roleStyleToCss(typography.name, titleColor), margin: 0 }}>{fullName}</h1>
              {pi.professionalTitle && <div style={{ ...roleStyleToCss(typography.subheading, subColor), marginTop: 2 }}>{pi.professionalTitle}</div>}
              {renderContact(isPageDark)}
            </div>
            {renderPhoto(isPageDark)}
          </div>
        </div>
      );
    }

    if (layout.headerVariant === 'minimal-boxed') {
      return (
        <div style={{ padding: `${layout.headerHeight}px ${padX} 12px`, position: 'relative', zIndex: 1 }}>
          <div style={{ border: `2px solid ${colors.heading}`, padding: '16px 22px', textAlign: 'center' }}>
            <h1 style={{ ...roleStyleToCss(typography.name, titleColor), margin: 0, textAlign: 'center' }}>{fullName}</h1>
            {pi.professionalTitle && <div style={{ ...roleStyleToCss(typography.subheading, subColor), marginTop: 4, textAlign: 'center', letterSpacing: '0.12em', textTransform: 'uppercase', fontSize: '8.5pt' }}>{pi.professionalTitle}</div>}
          </div>
          <div className="mt-2">{renderContact(isPageDark, false, true)}</div>
        </div>
      );
    }

    if (layout.headerVariant === 'terminal-bar') {
      return (
        <div style={{ background: hBgGrad, color: '#fff', padding: `${layout.headerHeight}px ${padX}`, borderBottom: `4px solid ${colors.accent}`, position: 'relative', zIndex: 1 }}>
          <div className="flex items-center gap-1.5 mb-2">
            <span style={{ width: 9, height: 9, borderRadius: 99, backgroundColor: '#EF4444' }} />
            <span style={{ width: 9, height: 9, borderRadius: 99, backgroundColor: '#F59E0B' }} />
            <span style={{ width: 9, height: 9, borderRadius: 99, backgroundColor: '#10B981' }} />
            <span style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: '7.2pt', color: '#94A3B8', marginLeft: 8 }}>~/careers/{(pi.firstName || 'dev').toLowerCase()}.resume</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <div>
              <h1 style={{ ...roleStyleToCss(typography.name, '#FFFFFF'), margin: 0 }}>{fullName}</h1>
              {pi.professionalTitle && <div style={{ ...roleStyleToCss(typography.subheading, colors.accent), marginTop: 3 }}>{`> ${pi.professionalTitle}`}</div>}
              {renderContact(true)}
            </div>
            {renderPhoto(true)}
          </div>
        </div>
      );
    }

    if (layout.headerVariant === 'diagonal-accent') {
      return (
        <div style={{ position: 'relative', background: hBgGrad, padding: `${layout.headerHeight + 6}px ${padX} ${layout.headerHeight + 22}px`, clipPath: 'polygon(0 0, 100% 0, 100% 78%, 0 100%)', zIndex: 1 }}>
          <div className="flex items-center justify-between gap-4">
            <div>
              <h1 style={{ ...roleStyleToCss(typography.name, '#FFFFFF'), margin: 0 }}>{fullName}</h1>
              {pi.professionalTitle && <div style={{ ...roleStyleToCss(typography.subheading, 'rgba(255,255,255,0.92)'), marginTop: 3 }}>{pi.professionalTitle}</div>}
              {renderContact(true)}
            </div>
            {renderPhoto(true, photo.size + 8)}
          </div>
        </div>
      );
    }

    if (layout.headerVariant === 'monogram-box') {
      return (
        <div style={{ padding: `${layout.headerHeight}px ${padX} 14px`, borderBottom: `2.5px solid ${colors.primary}`, position: 'relative', zIndex: 1 }}>
          <div className="flex items-center gap-4">
            <div style={{ width: 58, height: 58, backgroundColor: colors.primary, color: '#FFFFFF', borderRadius: layout.borderRadius, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: `"${typography.name.fontFamily}", serif`, fontWeight: 800, fontSize: '20pt', boxShadow: getElevationShadow(2), flexShrink: 0 }}>
              {initials}
            </div>
            <div className="flex-1">
              <h1 style={{ ...roleStyleToCss(typography.name, titleColor), margin: 0 }}>{fullName}</h1>
              {pi.professionalTitle && <div style={{ ...roleStyleToCss(typography.subheading, subColor), marginTop: 2 }}>{pi.professionalTitle}</div>}
              {renderContact(isPageDark)}
            </div>
            {renderPhoto(isPageDark)}
          </div>
        </div>
      );
    }

    if (layout.headerVariant === 'centered') {
      return (
        <div style={{ padding: `${layout.headerHeight}px ${padX} 14px`, textAlign: 'center', borderBottom: dividerCss, position: 'relative', zIndex: 1 }}>
          {photo.shape !== 'none' && pi.profilePhoto && <div className="flex justify-center mb-2.5">{renderPhoto(isPageDark)}</div>}
          <h1 style={{ ...roleStyleToCss(typography.name, titleColor), margin: 0, textAlign: 'center' }}>{fullName}</h1>
          {pi.professionalTitle && <div style={{ ...roleStyleToCss(typography.subheading, subColor), marginTop: 3, textAlign: 'center' }}>{pi.professionalTitle}</div>}
          {renderContact(isPageDark, false, true)}
        </div>
      );
    }

    if (layout.headerVariant === 'split-contact') {
      return (
        <div style={{ padding: `${layout.headerHeight}px ${padX} 14px`, borderBottom: `2.5px solid ${colors.primary}`, position: 'relative', zIndex: 1 }}>
          <div className="flex items-center justify-between gap-4">
            <div>
              <h1 style={{ ...roleStyleToCss(typography.name, titleColor), margin: 0 }}>{fullName}</h1>
              {pi.professionalTitle && <div style={{ ...roleStyleToCss(typography.subheading, subColor), marginTop: 3 }}>{pi.professionalTitle}</div>}
            </div>
            <div className="flex items-center gap-3.5">
              <div style={{ textAlign: 'right' }}>{renderContact(isPageDark, true)}</div>
              {renderPhoto(isPageDark)}
            </div>
          </div>
        </div>
      );
    }

    if (layout.headerVariant === 'editorial-masthead') {
      return (
        <div style={{ padding: `${layout.headerHeight}px ${padX} 12px`, borderTop: `5px solid ${colors.primary}`, borderBottom: `1.5px solid ${colors.heading}`, textAlign: 'center', position: 'relative', zIndex: 1 }}>
          <h1 style={{ ...roleStyleToCss(typography.name, titleColor), margin: 0, textAlign: 'center', letterSpacing: '0.07em' }}>{fullName}</h1>
          {pi.professionalTitle && <div style={{ ...roleStyleToCss(typography.subheading, subColor), marginTop: 4, textAlign: 'center', textTransform: 'uppercase', letterSpacing: '0.16em', fontSize: '8.5pt' }}>{pi.professionalTitle}</div>}
          <div className="mt-2">{renderContact(isPageDark, false, true)}</div>
        </div>
      );
    }

    return (
      <div style={{ padding: `${layout.headerHeight}px ${padX} 12px`, borderBottom: dividerCss, position: 'relative', zIndex: 1 }}>
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 style={{ ...roleStyleToCss(typography.name, titleColor), margin: 0 }}>{fullName}</h1>
            {pi.professionalTitle && <div style={{ ...roleStyleToCss(typography.subheading, subColor), marginTop: 2 }}>{pi.professionalTitle}</div>}
            {renderContact(isPageDark)}
          </div>
          {renderPhoto(isPageDark)}
        </div>
      </div>
    );
  };

  const renderChartSection = (compact = false) => {
    if (!showChart || !chartCfg) return null;
    const chartHeading = chartCfg.title || 'Competency Breakdown';
    const textCol = compact && isSidebarDark ? '#F1F5F9' : isPageDark ? '#E2E8F0' : colors.heading;
    const mutedCol = compact && isSidebarDark ? 'rgba(255,255,255,0.72)' : isPageDark ? '#94A3B8' : colors.muted;
    const fakeSec: SectionConfigItem = { key: 'chart', title: chartHeading, visible: true, placement: compact ? 'sidebar' : 'main', order: 99 };
    return (
      <section className="cv-avoid-break">
        {renderSectionHeading(fakeSec, 6, compact)}
        <div style={compact ? { paddingTop: 4 } : { backgroundColor: isPageDark ? 'rgba(255,255,255,0.04)' : `${colors.primary}06`, border: `1px solid ${colors.border}`, borderRadius: Math.max(8, layout.borderRadius), padding: '10px 14px' }}>
          <ResumeChartBlock
            chart={chartCfg}
            content={content}
            primary={colors.primary}
            accent={colors.accent}
            secondary={colors.secondary}
            textColor={textCol}
            mutedColor={mutedCol}
            isDark={isPageDark || (compact && isSidebarDark)}
            compact={compact}
          />
        </div>
      </section>
    );
  };

  // Optional 3-card Material KPI highlight strip under header
  const renderTopKpiStrip = () => {
    if (geometry !== 'top-kpi-strip') return null;
    const stats = [
      { label: 'Experience', value: `${Math.max(1, content.experiences?.length || 0)}+ Roles` },
      { label: 'Core Skills', value: `${content.skills?.length || 0} Skills` },
      { label: 'Credentials', value: `${(content.education?.length || 0) + (content.certifications?.length || 0)} Items` },
    ];
    return (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, padding: `12px ${layout.pageMarginLeft}mm 0` }}>
        {stats.map((st) => (
          <div key={st.label} style={{ backgroundColor: isPageDark ? 'rgba(255,255,255,0.06)' : `${colors.primary}0D`, border: `1px solid ${colors.primary}26`, borderRadius: Math.max(8, layout.borderRadius), padding: '8px 12px', textAlign: 'center' }}>
            <div style={{ fontSize: '6.8pt', textTransform: 'uppercase', letterSpacing: '0.1em', color: colors.muted, fontWeight: 700 }}>{st.label}</div>
            <div style={{ fontSize: '11.5pt', fontWeight: 800, color: isPageDark ? '#FFFFFF' : colors.primary, marginTop: 1 }}>{st.value}</div>
          </div>
        ))}
      </div>
    );
  };

  // Sidebar surface with gradient & floating card support
  const sidebarBgCss: React.CSSProperties = layout.sidebarGradientEnd
    ? { background: `linear-gradient(180deg, ${colors.sidebarBackground} 0%, ${layout.sidebarGradientEnd} 100%)` }
    : { backgroundColor: colors.sidebarBackground || '#F8FAFC' };

  const isFloatingSidebar = geometry === 'floating-sidebar';

  const sidebarNode = isTwoCol ? (
    <aside
      style={{
        width: `${layout.sidebarWidth}%`,
        ...sidebarBgCss,
        padding: isFloatingSidebar ? '16px 14px' : `18px ${Math.max(10, layout.pageMarginLeft - 3)}mm`,
        margin: isFloatingSidebar ? `14px ${layout.sidebarPosition === 'right' ? '14px' : '0'} 14px ${layout.sidebarPosition === 'left' ? '14px' : '0'}` : undefined,
        borderRadius: isFloatingSidebar ? Math.max(12, layout.borderRadius) : undefined,
        boxShadow: isFloatingSidebar ? getElevationShadow(2) : undefined,
        borderRight: !isFloatingSidebar && layout.sidebarPosition === 'left' && layout.archetype === 'newspaper-ruled' ? `1.5px solid ${colors.border}` : undefined,
        borderLeft: !isFloatingSidebar && layout.sidebarPosition === 'right' && layout.archetype === 'newspaper-ruled' ? `1.5px solid ${colors.border}` : undefined,
        flexShrink: 0,
        position: 'relative',
        zIndex: 1,
      }}
    >
      {layout.headerVariant === 'sidebar-embedded' && (
        <div className="mb-5">
          {pi.profilePhoto && photo.shape !== 'none' && <div className="mb-3">{renderPhoto(isSidebarDark, photo.size + 6)}</div>}
          <h1 style={{ ...roleStyleToCss(typography.name, isSidebarDark ? '#FFFFFF' : colors.heading), fontSize: `${Math.min(20, typography.name.fontSize)}pt`, margin: 0 }}>{fullName}</h1>
          {pi.professionalTitle && (
            <div style={{ ...roleStyleToCss(typography.subheading, isSidebarDark ? colors.accent : colors.primary), marginTop: 3, fontSize: '9.2pt' }}>{pi.professionalTitle}</div>
          )}
          <div className="mt-3 pt-3" style={{ borderTop: `1px solid ${isSidebarDark ? 'rgba(255,255,255,0.22)' : colors.border}` }}>
            {renderContact(isSidebarDark, true)}
          </div>
        </div>
      )}
      <div style={{ display: 'flex', flexDirection: 'column', gap: `${layout.sectionSpacing}px` }}>
        {sidebarSections.map((sec, idx) => (
          <section key={sec.key} className={layout.pageBreakBeforeSections?.includes(sec.key) ? 'cv-page-break' : ''}>
            {renderSectionHeading(sec, idx, true)}
            {renderSectionBody(sec.key, true)}
          </section>
        ))}
        {showChart && chartCfg?.placement === 'sidebar' && renderChartSection(true)}
      </div>
    </aside>
  ) : null;

  // Swiss left-label rail body layout
  const renderSwissBody = () => (
    <main style={{ flex: 1, padding: `18px ${layout.pageMarginRight}mm`, display: 'flex', flexDirection: 'column', gap: `${layout.sectionSpacing + 2}px`, position: 'relative', zIndex: 1 }}>
      {effectiveSections.filter((s) => hasSectionData(s.key)).map((sec) => (
        <section key={sec.key} style={{ display: 'grid', gridTemplateColumns: '22% 1fr', gap: 18, borderTop: `1px solid ${colors.border}`, paddingTop: 10 }}>
          <div>
            <h3 style={{ ...roleStyleToCss(typography.sectionHeading, isPageDark ? colors.accent : colors.primary), margin: 0 }}>{sec.title}</h3>
          </div>
          <div>{renderSectionBody(sec.key, false)}</div>
        </section>
      ))}
    </main>
  );

  // Bento grid body layout (Material 3 rounded cards)
  const renderBentoBody = () => {
    const visible = effectiveSections.filter((s) => hasSectionData(s.key));
    const summarySec = visible.find((s) => s.key === 'summary');
    const expSec = visible.find((s) => s.key === 'experience');
    const rest = visible.filter((s) => s.key !== 'summary' && s.key !== 'experience');

    const tileStyle: React.CSSProperties = {
      backgroundColor: isPageDark ? 'rgba(255,255,255,0.05)' : '#FFFFFF',
      borderRadius: Math.max(12, layout.borderRadius),
      padding: '12px 14px',
      boxShadow: getElevationShadow(1),
      border: `1px solid ${isPageDark ? 'rgba(255,255,255,0.08)' : colors.border}`,
    };

    return (
      <main style={{ flex: 1, padding: `14px ${layout.pageMarginLeft}mm`, display: 'flex', flexDirection: 'column', gap: 12, position: 'relative', zIndex: 1 }}>
        {summarySec && (
          <section style={{ ...tileStyle, borderLeft: `4px solid ${colors.primary}` }}>
            {renderSectionHeading(summarySec, 0, false)}
            {renderSectionBody(summarySec.key, false)}
          </section>
        )}
        {expSec && (
          <section style={tileStyle}>
            {renderSectionHeading(expSec, 1, false)}
            {renderSectionBody(expSec.key, false)}
          </section>
        )}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          {rest.map((sec, idx) => (
            <section key={sec.key} style={tileStyle}>
              {renderSectionHeading(sec, idx + 2, false)}
              {renderSectionBody(sec.key, false)}
            </section>
          ))}
        </div>
      </main>
    );
  };

  const mainNode = (
    <main
      style={{
        flex: 1,
        padding: `${isLandscape ? 14 : 18}px ${layout.pageMarginRight}mm ${layout.pageMarginBottom}mm ${isTwoCol && !isFloatingSidebar ? 18 : layout.pageMarginLeft}mm`,
        display: isLandscape && !isTwoCol ? 'grid' : 'flex',
        gridTemplateColumns: isLandscape && !isTwoCol ? '1.35fr 1fr' : undefined,
        alignContent: isLandscape && !isTwoCol ? 'start' : undefined,
        flexDirection: isLandscape && !isTwoCol ? undefined : 'column',
        gap: `${isLandscape ? Math.min(12, layout.sectionSpacing) : layout.sectionSpacing}px`,
        minWidth: 0,
        position: 'relative',
        zIndex: 1,
      }}
    >
      {mainSections.map((sec, idx) => (
        <section key={sec.key} className={layout.pageBreakBeforeSections?.includes(sec.key) ? 'cv-page-break' : ''}>
          {renderSectionHeading(sec, idx, false)}
          {renderSectionBody(sec.key, false)}
        </section>
      ))}
      {showChart && (!chartCfg?.placement || chartCfg.placement === 'main' || (chartCfg.placement === 'sidebar' && !isTwoCol)) && renderChartSection(false)}
    </main>
  );

  const isFloatingSheet = geometry === 'floating-sheet';
  const hasRibbon = layout.archetype === 'ribbon-accent' || geometry === 'ribbon-numbered';

  const sheetInner = (
    <div
      style={{
        position: 'relative',
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        ...buildBgCss(design),
        borderRadius: isFloatingSheet ? Math.max(14, layout.borderRadius) : undefined,
        boxShadow: isFloatingSheet ? getElevationShadow(3) : undefined,
        overflow: 'hidden',
        borderLeft: hasRibbon ? `10px solid ${colors.primary}` : undefined,
      }}
    >
      {renderGraphicDecor()}
      {renderHeader()}
      {renderTopKpiStrip()}
      {showChart && chartCfg?.placement === 'top' && (
        <div style={{ padding: `10px ${layout.pageMarginLeft}mm 0`, position: 'relative', zIndex: 1 }}>
          {renderChartSection(false)}
        </div>
      )}

      {geometry === 'swiss-rail' ? (
        renderSwissBody()
      ) : geometry === 'bento-cards' ? (
        renderBentoBody()
      ) : (
        <div style={{ display: 'flex', flex: 1, flexDirection: 'row', alignItems: 'stretch', position: 'relative', zIndex: 1 }}>
          {layout.sidebarPosition === 'left' && sidebarNode}
          {mainNode}
          {layout.sidebarPosition === 'right' && sidebarNode}
        </div>
      )}

      {(layout.footerText || layout.showPageNumbers) && (
        <footer
          style={{
            padding: `6px ${layout.pageMarginRight}mm`,
            borderTop: `1px solid ${colors.border}`,
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '7.2pt',
            color: colors.muted,
          }}
        >
          <span>{layout.footerText || ''}</span>
          {layout.showPageNumbers && <span>Page 1</span>}
        </footer>
      )}
    </div>
  );

  return (
    <div
      id={documentId}
      className={`cv-document-root relative overflow-hidden ${className}`}
      style={{
        width: `${pageWidthPx}px`,
        minHeight: `${pageHeightPx}px`,
        backgroundColor: isFloatingSheet ? layout.canvasColor || colors.primary : colors.background || '#FFFFFF',
        padding: isFloatingSheet ? '20px' : undefined,
        color: isPageDark ? '#E2E8F0' : colors.body,
        boxSizing: 'border-box',
        boxShadow: isThumbnail ? 'none' : undefined,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {sheetInner}

      {showPageGuides && !isThumbnail && (
        <div aria-hidden style={{ position: 'absolute', top: `${pageHeightPx}px`, left: 0, right: 0, borderTop: '2px dashed rgba(101, 88, 245, 0.55)', pointerEvents: 'none' }}>
          <span style={{ position: 'absolute', right: 8, top: -18, fontSize: 10, fontWeight: 600, color: '#6558F5', background: '#F0EDFF', padding: '1px 6px', borderRadius: 4 }}>
            Page 2 Break
          </span>
        </div>
      )}
    </div>
  );
};
