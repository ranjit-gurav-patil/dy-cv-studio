import React, { useMemo } from 'react';
import type { TemplateDefinition, UserProfileData } from '@shared/types';
import { ResumeDocumentRenderer } from '@/templates/ResumeDocumentRenderer';
import { SAMPLE_PREVIEW_PROFILE } from '@/utils/sampleProfile';

interface Props {
  template: TemplateDefinition;
  profile?: UserProfileData;
  scale?: number;
  className?: string;
}

/**
 * Renders a genuine, live-scaled mini preview of any TemplateDefinition
 * using our actual ResumeDocumentRenderer (supports both Portrait and Landscape).
 */
export const TemplateThumbnail: React.FC<Props> = React.memo(({ template, profile, scale = 0.285, className = '' }) => {
  const data = useMemo(() => profile || SAMPLE_PREVIEW_PROFILE, [profile]);
  const isLandscape = template.defaultDesign.layout.orientation === 'landscape';
  const w = isLandscape ? 1123 : 794;
  const h = isLandscape ? 794 : 1123;
  // Normalize horizontal cards to match card width cleanly
  const effectiveScale = isLandscape ? scale * 0.72 : scale;

  return (
    <div
      className={`relative overflow-hidden bg-white select-none pointer-events-none ${className}`}
      style={{
        width: `${Math.round(w * effectiveScale)}px`,
        height: `${Math.round(h * effectiveScale)}px`,
      }}
    >
      <div
        style={{
          width: `${w}px`,
          height: `${h}px`,
          transform: `scale(${effectiveScale})`,
          transformOrigin: 'top left',
        }}
      >
        <ResumeDocumentRenderer content={data} design={template.defaultDesign} isThumbnail />
      </div>
    </div>
  );
});
TemplateThumbnail.displayName = 'TemplateThumbnail';
