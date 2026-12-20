import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles, CheckCircle2 } from 'lucide-react';
import { BrandLogo } from '@/components/common/BrandLogo';

export const AuthShell: React.FC<{ title: string; subtitle: string; children: React.ReactNode }> = ({
  title,
  subtitle,
  children,
}) => (
  <div className="min-h-screen grid lg:grid-cols-12 bg-slate-50 dark:bg-[#0B0F1A]">
    {/* Left animated brand panel */}
    <div className="hidden lg:flex lg:col-span-5 relative overflow-hidden bg-midnight-gradient mesh-dark flex-col justify-between p-12 text-white">
      <div className="pointer-events-none absolute -top-20 -right-20 h-72 w-72 rounded-full bg-violetElectric/25 blur-3xl animate-pulse-soft" />
      <div className="pointer-events-none absolute bottom-10 -left-16 h-64 w-64 rounded-full bg-indigoBrand/30 blur-3xl animate-float-slow" />

      <Link to="/" className="relative z-10 w-fit">
        <BrandLogo size="md" inverted />
      </Link>

      <div className="relative z-10 space-y-6">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-violetElectric backdrop-blur">
          <Sparkles size={13} /> Free Forever • Privacy First
        </span>
        <h2 className="font-display text-3xl font-extrabold leading-tight">
          Your Experience. Your Story. Your Next Opportunity.
        </h2>
        <ul className="space-y-3 text-sm text-slate-300">
          {[
            '100+ genuinely distinct, recruiter-tested CV templates',
            'Live Google Fonts, color palettes & layout studio',
            'Watermark-free PDF & editable DOCX downloads',
            'Honest AI editing & transparent job-match scoring',
          ].map((pt) => (
            <li key={pt} className="flex items-start gap-2.5">
              <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-400" />
              <span>{pt}</span>
            </li>
          ))}
        </ul>
      </div>

      <p className="relative z-10 text-xs text-slate-400">
        © {new Date().getFullYear()} Dysonway CV Studio. Your private resume data stays yours.
      </p>
    </div>

    {/* Right glass form panel */}
    <div className="lg:col-span-7 flex flex-col justify-center px-4 py-10 sm:px-8 lg:px-14 mesh-bg">
      <div className="mx-auto w-full max-w-md">
        <div className="lg:hidden mb-6 flex justify-center">
          <Link to="/">
            <BrandLogo size="md" />
          </Link>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel rounded-3xl p-6 sm:p-8 shadow-paper"
        >
          <h1 className="font-display text-2xl font-extrabold text-midnight dark:text-white">{title}</h1>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
          <div className="mt-6">{children}</div>
        </motion.div>
      </div>
    </div>
  </div>
);
