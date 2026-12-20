import React from 'react';

interface Props {
  size?: 'sm' | 'md' | 'lg';
  inverted?: boolean;
  showBadge?: boolean;
}

export const BrandLogo: React.FC<Props> = ({ size = 'md', inverted = false, showBadge = false }) => {
  const height = size === 'sm' ? 'h-7' : size === 'lg' ? 'h-11' : 'h-8';
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span
        className={`inline-flex items-center rounded-xl px-2 py-1 transition ${
          inverted ? 'bg-white shadow-sm' : 'bg-transparent'
        }`}
      >
        <img
          src="/assets/dysonway-logo.jpg"
          alt="Dysonway"
          className={`${height} w-auto object-contain rounded-sm ${inverted ? '' : 'mix-blend-multiply'}`}
        />
      </span>
      {showBadge && (
        <span className="hidden sm:inline-flex items-center rounded-full bg-lavenderSoft px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-indigoBrand dark:bg-indigoBrand/20 dark:text-violetElectric">
          CV Studio
        </span>
      )}
    </span>
  );
};
