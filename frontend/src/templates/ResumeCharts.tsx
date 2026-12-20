import React from 'react';
import type { ChartConfig, ChartDataPoint, UserProfileData } from '@shared/types';

interface Props {
  chart: ChartConfig;
  content: UserProfileData;
  primary: string;
  accent: string;
  secondary: string;
  textColor: string;
  mutedColor: string;
  isDark?: boolean;
  compact?: boolean;
}

const CHART_PALETTE_EXTRA = ['#06B6D4', '#10B981', '#F59E0B', '#EC4899', '#8B5CF6', '#3B82F6'];

export function deriveChartPoints(chart: ChartConfig, content: UserProfileData, primary: string, accent: string, secondary: string): ChartDataPoint[] {
  if (chart.customData && chart.customData.length > 0) {
    return chart.customData.slice(0, 7);
  }
  const skills = (content.skills || []).filter((s) => !s.hidden && s.name).slice(0, 6);
  const colors = [primary, accent, secondary, ...CHART_PALETTE_EXTRA];
  if (skills.length >= 3) {
    return skills.map((s, i) => ({
      label: s.name.length > 14 ? s.name.slice(0, 12) + '…' : s.name,
      value:
        s.proficiencyPercent ??
        (s.proficiencyLevel === 'Expert' || s.proficiencyLevel === 'Master'
          ? 92
          : s.proficiencyLevel === 'Advanced'
          ? 80
          : s.proficiencyLevel === 'Intermediate'
          ? 64
          : 74),
      color: colors[i % colors.length],
    }));
  }
  // Safe empty-state derived from profile section coverage
  return [
    { label: 'Experience', value: Math.min(100, 40 + (content.experiences?.length || 0) * 22), color: primary },
    { label: 'Skills', value: Math.min(100, 35 + (content.skills?.length || 0) * 10), color: accent },
    { label: 'Education', value: content.education?.length ? 85 : 30, color: colors[2] },
    { label: 'Projects', value: Math.min(100, 30 + (content.projects?.length || 0) * 25), color: colors[3] },
    { label: 'Credentials', value: Math.min(100, 30 + (content.certifications?.length || 0) * 22), color: colors[4] },
  ];
}

export const ResumeChartBlock: React.FC<Props> = ({
  chart,
  content,
  primary,
  accent,
  secondary,
  textColor,
  mutedColor,
  isDark = false,
  compact = false,
}) => {
  if (!chart.enabled || chart.variant === 'none') return null;

  const points = deriveChartPoints(chart, content, primary, accent, secondary);
  const trackColor = isDark ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.09)';

  // 1. RADAR / SPIDER CHART
  if (chart.variant === 'radar') {
    const size = compact ? 168 : 200;
    const cx = size / 2;
    const cy = size / 2;
    const r = compact ? 52 : 66;
    const n = Math.max(3, points.length);
    const angleFor = (i: number) => (Math.PI * 2 * i) / n - Math.PI / 2;
    const polyAt = (scale: number) =>
      points
        .map((_, i) => {
          const a = angleFor(i);
          return `${cx + Math.cos(a) * r * scale},${cy + Math.sin(a) * r * scale}`;
        })
        .join(' ');
    const dataPoly = points
      .map((pt, i) => {
        const a = angleFor(i);
        const sc = Math.max(0.18, Math.min(1, pt.value / 100));
        return `${cx + Math.cos(a) * r * sc},${cy + Math.sin(a) * r * sc}`;
      })
      .join(' ');

    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} style={{ overflow: 'visible' }}>
          {[0.33, 0.66, 1].map((lvl) => (
            <polygon key={lvl} points={polyAt(lvl)} fill="none" stroke={trackColor} strokeWidth="1" />
          ))}
          {points.map((_, i) => {
            const a = angleFor(i);
            return <line key={i} x1={cx} y1={cy} x2={cx + Math.cos(a) * r} y2={cy + Math.sin(a) * r} stroke={trackColor} strokeWidth="1" />;
          })}
          <polygon points={dataPoly} fill={`${primary}42`} stroke={primary} strokeWidth="2" />
          {points.map((pt, i) => {
            const a = angleFor(i);
            const sc = Math.max(0.18, Math.min(1, pt.value / 100));
            const lx = cx + Math.cos(a) * (r + 16);
            const ly = cy + Math.sin(a) * (r + 14);
            return (
              <g key={i}>
                <circle cx={cx + Math.cos(a) * r * sc} cy={cy + Math.sin(a) * r * sc} r="3.2" fill={accent} stroke="#fff" strokeWidth="1" />
                <text x={lx} y={ly} textAnchor="middle" dominantBaseline="middle" fill={mutedColor} fontSize="7.2" fontWeight="600">
                  {pt.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    );
  }

  // 2. DONUT / RING BREAKDOWN CHART
  if (chart.variant === 'donut') {
    const size = compact ? 112 : 128;
    const r = 42;
    const circ = 2 * Math.PI * r;
    const total = points.reduce((acc, p) => acc + Math.max(1, p.value), 0);
    let offset = 0;

    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: compact ? 'wrap' : 'nowrap', justifyContent: compact ? 'center' : 'flex-start' }}>
        <svg viewBox="0 0 110 110" width={size} height={size} style={{ flexShrink: 0 }}>
          <circle cx="55" cy="55" r={r} fill="none" stroke={trackColor} strokeWidth="14" />
          {points.map((pt, i) => {
            const frac = Math.max(1, pt.value) / total;
            const dash = frac * circ;
            const seg = (
              <circle
                key={i}
                cx="55"
                cy="55"
                r={r}
                fill="none"
                stroke={pt.color || primary}
                strokeWidth="14"
                strokeDasharray={`${dash} ${circ - dash}`}
                strokeDashoffset={-offset}
                transform="rotate(-90 55 55)"
              />
            );
            offset += dash;
            return seg;
          })}
          <text x="55" y="52" textAnchor="middle" fill={textColor} fontSize="14" fontWeight="800">
            {Math.round(points.reduce((a, b) => a + b.value, 0) / points.length)}%
          </text>
          <text x="55" y="65" textAnchor="middle" fill={mutedColor} fontSize="6.5" fontWeight="700">
            AVG SKILL
          </text>
        </svg>
        {chart.showLegend !== false && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 90, flex: 1 }}>
            {points.map((pt, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6, fontSize: '7.2pt' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: textColor, fontWeight: 500 }}>
                  <span style={{ width: 7, height: 7, borderRadius: 99, backgroundColor: pt.color || primary, flexShrink: 0 }} />
                  {pt.label}
                </span>
                <span style={{ color: mutedColor, fontWeight: 700 }}>{pt.value}%</span>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // 3. RADIAL GAUGES GRID (Top 4-6 circular KPI rings)
  if (chart.variant === 'gauges') {
    const shown = points.slice(0, compact ? 4 : 6);
    const cols = compact ? 2 : Math.min(3, shown.length);
    const r = 20;
    const circ = 2 * Math.PI * r;
    return (
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 8 }}>
        {shown.map((pt, i) => {
          const pct = Math.max(0, Math.min(100, pt.value));
          const dash = (pct / 100) * circ;
          return (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 2 }}>
              <svg viewBox="0 0 54 54" width={50} height={50}>
                <circle cx="27" cy="27" r={r} fill="none" stroke={trackColor} strokeWidth="5.5" />
                <circle cx="27" cy="27" r={r} fill="none" stroke={pt.color || primary} strokeWidth="5.5" strokeLinecap="round" strokeDasharray={`${dash} ${circ}`} transform="rotate(-90 27 27)" />
                <text x="27" y="30" textAnchor="middle" fill={textColor} fontSize="10" fontWeight="800">
                  {pct}
                </text>
              </svg>
              <span style={{ fontSize: '6.8pt', fontWeight: 600, color: mutedColor, lineHeight: 1.15 }}>{pt.label}</span>
            </div>
          );
        })}
      </div>
    );
  }

  // 4. STACKED DOMAIN ALLOCATION BAR
  if (chart.variant === 'stacked') {
    const total = points.reduce((a, b) => a + Math.max(1, b.value), 0);
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ display: 'flex', height: 18, width: '100%', borderRadius: 99, overflow: 'hidden', gap: 2 }}>
          {points.map((pt, i) => (
            <div
              key={i}
              title={`${pt.label}: ${pt.value}%`}
              style={{
                flex: Math.max(1, pt.value) / total,
                backgroundColor: pt.color || primary,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '6.5pt',
                color: '#FFFFFF',
                fontWeight: 700,
              }}
            >
              {!compact && Math.round((pt.value / total) * 100) >= 14 ? `${Math.round((pt.value / total) * 100)}%` : ''}
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 10px' }}>
          {points.map((pt, i) => (
            <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '6.9pt', color: textColor, fontWeight: 500 }}>
              <span style={{ width: 7, height: 7, borderRadius: 2, backgroundColor: pt.color || primary }} />
              {pt.label}
            </span>
          ))}
        </div>
      </div>
    );
  }

  // 5. HORIZONTAL BAR CHART (Default `hbar`)
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {points.map((pt, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ width: compact ? 64 : 88, fontSize: '7.1pt', fontWeight: 600, color: textColor, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', flexShrink: 0 }}>
            {pt.label}
          </span>
          <div style={{ flex: 1, height: 9, borderRadius: 99, backgroundColor: trackColor, overflow: 'hidden' }}>
            <div
              style={{
                width: `${Math.max(8, Math.min(100, pt.value))}%`,
                height: '100%',
                borderRadius: 99,
                background: `linear-gradient(90deg, ${pt.color || primary}, ${accent})`,
              }}
            />
          </div>
          <span style={{ width: 26, textAlign: 'right', fontSize: '6.9pt', fontWeight: 700, color: mutedColor, flexShrink: 0 }}>
            {pt.value}%
          </span>
        </div>
      ))}
    </div>
  );
};
