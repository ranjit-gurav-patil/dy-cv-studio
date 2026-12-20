import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  UserCircle2,
  FileText,
  LayoutGrid,
  Target,
  Download,
  Settings,
  ShieldCheck,
  LogOut,
  Moon,
  Sun,
  Menu,
  X,
  Plus,
} from 'lucide-react';
import { BrandLogo } from '@/components/common/BrandLogo';
import { useAuthStore } from '@/store/useAuthStore';
import { useThemeStore } from '@/store/useThemeStore';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/profile', label: 'Master Profile', icon: UserCircle2 },
  { to: '/templates', label: '100+ Templates', icon: LayoutGrid },
  { to: '/job-matcher', label: 'Job Matcher', icon: Target },
  { to: '/exports', label: 'Export History', icon: Download },
  { to: '/settings', label: 'Account & Security', icon: Settings },
];

export const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuthStore();
  const { dark, toggle } = useThemeStore();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between px-4 border-b border-slate-200/70 dark:border-white/10">
        <Link to="/dashboard" className="flex items-center">
          <BrandLogo size="sm" inverted={dark} />
        </Link>
        <button className="lg:hidden p-1.5 text-slate-500" onClick={() => setMobileOpen(false)}>
          <X size={18} />
        </button>
      </div>

      <div className="p-3">
        <Link
          to="/templates"
          className="btn-primary w-full py-2.5 text-xs shadow-sm"
          onClick={() => setMobileOpen(false)}
        >
          <Plus size={15} /> Create New CV
        </Link>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-2 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-lavenderSoft text-indigoBrand dark:bg-indigoBrand/20 dark:text-violetElectric'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-midnight dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-white'
                }`
              }
            >
              <Icon size={17} />
              {item.label}
            </NavLink>
          );
        })}

        {user?.role === 'admin' && (
          <NavLink
            to="/admin"
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition mt-4 border border-dashed border-indigoBrand/30 ${
                isActive
                  ? 'bg-indigoBrand text-white'
                  : 'text-indigoBrand hover:bg-lavenderSoft/60 dark:text-violetElectric'
              }`
            }
          >
            <ShieldCheck size={17} />
            Admin Panel
          </NavLink>
        )}
      </nav>

      <div className="border-t border-slate-200/70 p-3 dark:border-white/10">
        <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-2.5 dark:bg-slate-800/60">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-gradient text-xs font-bold text-white">
            {(user?.firstName?.[0] || 'U').toUpperCase()}
            {(user?.lastName?.[0] || '').toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-midnight dark:text-white">
              {user?.firstName} {user?.lastName}
            </p>
            <p className="truncate text-[11px] text-slate-500">{user?.email}</p>
          </div>
          <button
            onClick={handleLogout}
            title="Sign out"
            className="p-1.5 text-slate-400 hover:text-rose-500 transition"
          >
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50/70 dark:bg-[#0B0F1A]">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-slate-200/80 bg-white dark:border-white/10 dark:bg-[#111827]">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10 w-72 max-w-[82vw] bg-white dark:bg-[#111827] h-full shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/85 px-4 backdrop-blur-md sm:px-6 dark:border-white/10 dark:bg-[#111827]/85">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden rounded-xl border border-slate-200 p-2 text-slate-600 dark:border-slate-700 dark:text-slate-300"
            >
              <Menu size={18} />
            </button>
            <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
              <FileText size={14} className="text-indigoBrand" />
              Free Forever Plan • Zero Watermarks
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={toggle}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              aria-label="Toggle dark mode"
            >
              {dark ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <Link to="/profile" className="btn-secondary py-1.5 px-3 text-xs">
              Edit Profile
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
};
