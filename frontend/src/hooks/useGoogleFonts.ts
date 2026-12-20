import { useEffect } from 'react';
import { GOOGLE_FONTS_CATALOG } from '@shared/constants';

const loadedFonts = new Set<string>();

export function buildGoogleFontUrl(family: string, weights?: number[]): string {
  const entry = GOOGLE_FONTS_CATALOG.find((f) => f.family.toLowerCase() === family.toLowerCase());
  const wList = weights && weights.length > 0 ? weights : entry?.weights || [400, 500, 600, 700];
  const uniqueWeights = Array.from(new Set(wList)).sort((a, b) => a - b);
  const encodedFamily = family.trim().replace(/\s+/g, '+');
  const hasMultiple = uniqueWeights.length > 1;
  return hasMultiple
    ? `https://fonts.googleapis.com/css2?family=${encodedFamily}:ital,wght@0,${uniqueWeights.join(';0,')}&display=swap`
    : `https://fonts.googleapis.com/css2?family=${encodedFamily}:wght@${uniqueWeights[0]}&display=swap`;
}

export function ensureGoogleFontLoaded(family?: string) {
  if (!family) return;
  const trimmed = family.trim();
  if (!trimmed || loadedFonts.has(trimmed.toLowerCase())) return;
  if (['Inter', 'Plus Jakarta Sans', 'Arial', 'Georgia', 'Helvetica', 'Times New Roman', 'Calibri', 'system-ui'].includes(trimmed)) {
    return;
  }

  const linkId = `gf-${trimmed.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  if (!document.getElementById(linkId)) {
    const link = document.createElement('link');
    link.id = linkId;
    link.rel = 'stylesheet';
    link.href = buildGoogleFontUrl(trimmed);
    document.head.appendChild(link);
  }
  loadedFonts.add(trimmed.toLowerCase());
}

export function useGoogleFonts(families: (string | undefined)[]) {
  const key = Array.from(new Set(families.filter(Boolean) as string[])).sort().join('|');
  useEffect(() => {
    key.split('|').filter(Boolean).forEach((f) => ensureGoogleFontLoaded(f));
  }, [key]);
}

export function collectFontLinks(families: (string | undefined)[]): string[] {
  const unique = Array.from(new Set(families.filter(Boolean) as string[]));
  return unique.map((f) => buildGoogleFontUrl(f));
}
