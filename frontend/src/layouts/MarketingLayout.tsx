import React from 'react';
import { Link } from 'react-router-dom';
import { Moon, Sun, ArrowRight, Sparkles } from 'lucide-react';
import { BrandLogo } from '@/components/common/BrandLogo';
import { useThemeStore } from '@/store/useThemeStore';
import { useAuthStore } from '@/store/useAuthStore';

export const MarketingLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { dark, toggle } = useThemeStore();
  const user = useAuthStore((s) => s.user);

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#0B0F1A]">
      <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/80 backdrop-blur-xl dark:border-white/10 dark:bg-[#0B0F1A]/80">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center">
            <BrandLogo size="md" inverted={dark} showBadge />
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300">
            <Link to="/templates" className="hover:text-indigoBrand transition">Templates</Link>
            <a href="/#how-it-works" className="hover:text-indigoBrand transition">How it Works</a>
            <a href="/#customize" className="hover:text-indigoBrand transition">Design Studio</a>
            <a href="/#ai-assistant" className="hover:text-indigoBrand transition">AI Assistant</a>
            <a href="/#faq" className="hover:text-indigoBrand transition">FAQ</a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              onClick={toggle}
              aria-label="Toggle theme"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {dark ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            {user ? (
              <Link to="/dashboard" className="btn-primary py-2 px-4 text-xs sm:text-sm">
                Dashboard <ArrowRight size={15} />
              </Link>
            ) : (
              <>
                <Link to="/login" className="hidden sm:inline-flex px-3.5 py-2 text-sm font-semibold text-midnight hover:text-indigoBrand dark:text-slate-200">
                  Sign In
                </Link>
                <Link to="/register" className="btn-primary py-2 px-4 text-xs sm:text-sm">
                  Create Free CV
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-slate-200 bg-slate-50 dark:border-white/10 dark:bg-[#080B14]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-4">
            <div className="md:col-span-2">
              <BrandLogo size="md" inverted={dark} />
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Your Experience. Your Story. Your Next Opportunity. A completely free, privacy-first CV and resume creation studio engineered for modern careers.
              </p>
              <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-lavenderSoft px-3 py-1 text-xs font-semibold text-indigoBrand dark:bg-indigoBrand/15 dark:text-violetElectric">
                <Sparkles size={13} /> 100% Free • No Watermarks • Full Ownership
              </div>
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-midnight dark:text-white">Platform</h4>
              <ul className="mt-3 space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
                <li><Link to="/templates" className="hover:text-indigoBrand">100+ Templates</Link></li>
                <li><Link to="/register" className="hover:text-indigoBrand">Profile Builder</Link></li>
                <li><Link to="/register" className="hover:text-indigoBrand">Design Studio</Link></li>
                <li><Link to="/register" className="hover:text-indigoBrand">Job Match Engine</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-midnight dark:text-white">Account</h4>
              <ul className="mt-3 space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
                <li><Link to="/login" className="hover:text-indigoBrand">Sign In</Link></li>
                <li><Link to="/register" className="hover:text-indigoBrand">Create Account</Link></li>
                <li><Link to="/forgot-password" className="hover:text-indigoBrand">Reset Password</Link></li>
              </ul>
            </div>
          </div>
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-200 pt-6 text-xs text-slate-500 dark:border-white/10">
            <span>© {new Date().getFullYear()} Dysonway CV Studio. All rights reserved.</span>
            <span>
              Contact:{' '}
              <a
                href="mailto:dysonway.digital@gmail.com"
                className="font-medium text-slate-600 transition hover:text-indigoBrand dark:text-slate-400 dark:hover:text-violetElectric"
              >
                dysonway.digital@gmail.com
              </a>
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};
