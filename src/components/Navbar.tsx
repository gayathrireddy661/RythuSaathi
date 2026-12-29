import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  BookOpenCheck,
  Bot,
  CheckSquare,
  ClipboardCheck,
  Globe,
  LayoutDashboard,
  LogOut,
  Menu,
  Sprout,
  User,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LANGUAGE_OPTIONS } from '../i18n/translations';
import type { Language } from '../types';

export const Navbar: React.FC = () => {
  const { language, setLanguage, t, farmer, logout, notifications } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = [
    { to: '/dashboard', label: t('nav_dashboard'), icon: LayoutDashboard },
    { to: '/schemes', label: t('nav_schemes'), icon: Sprout },
    { to: '/eligibility', label: t('nav_eligibility'), icon: ClipboardCheck },
    { to: '/documents', label: t('nav_documents'), icon: CheckSquare },
    { to: '/guide', label: t('nav_guide'), icon: BookOpenCheck },
    { to: '/assistant', label: t('nav_assistant'), icon: Bot },
  ];

  const isActive = (path: string) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-brand-100 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link to="/" className="flex shrink-0 items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-700 to-brand-500 text-white shadow-soft">
            <Sprout className="h-6 w-6" />
          </div>
          <div className="leading-tight">
            <span className="block text-lg font-extrabold tracking-tight text-brand-900">
              {t('brand')}
            </span>
            <span className="hidden text-[11px] font-medium text-brand-700 sm:block">
              {t('brand_sub')}
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold transition ${
                  isActive(item.to)
                    ? 'bg-brand-100 text-brand-900'
                    : 'text-stone-600 hover:bg-brand-50 hover:text-brand-800'
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          <div className="relative flex items-center rounded-xl border border-stone-200 bg-cream-50 px-2.5 py-1.5">
            <Globe className="mr-1.5 h-4 w-4 text-brand-700" />
            <select
              aria-label="Select Language"
              value={language}
              onChange={(e) => setLanguage(e.target.value as Language)}
              className="bg-transparent text-sm font-semibold text-stone-800 focus:outline-none"
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.native}
                </option>
              ))}
            </select>
          </div>

          <Link
            to="/notifications"
            title={t('nav_notifications')}
            className="relative hidden rounded-xl border border-stone-200 bg-white p-2 text-stone-600 transition hover:bg-brand-50 hover:text-brand-800 sm:inline-flex"
          >
            <Bell className="h-5 w-5" />
            {notifications.length > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-harvest-500 text-[10px] font-bold text-white">
                {Math.min(notifications.length, 9)}
              </span>
            )}
          </Link>

          {farmer ? (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                to="/profile"
                className="inline-flex items-center gap-2 rounded-xl border border-brand-200 bg-brand-50 px-3 py-2 text-sm font-semibold text-brand-900 transition hover:bg-brand-100"
              >
                <User className="h-4 w-4" />
                <span className="max-w-[110px] truncate">{farmer.name.split(' ')[0]}</span>
              </Link>
              <button
                onClick={handleLogout}
                title={t('nav_logout')}
                className="rounded-xl border border-stone-200 p-2 text-stone-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link to="/auth" className="btn-primary hidden !px-4 !py-2 !text-sm sm:inline-flex">
              {t('nav_login')}
            </Link>
          )}

          <button
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle Menu"
            className="inline-flex rounded-xl border border-stone-200 p-2 text-stone-700 lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-brand-100 bg-white px-4 pb-5 pt-3 lg:hidden">
          <nav className="grid grid-cols-2 gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-2 rounded-xl px-3 py-3 text-sm font-semibold ${
                    isActive(item.to)
                      ? 'bg-brand-100 text-brand-900'
                      : 'bg-cream-50 text-stone-700'
                  }`}
                >
                  <Icon className="h-4 w-4 text-brand-700" />
                  {item.label}
                </Link>
              );
            })}
            <Link
              to="/notifications"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 rounded-xl bg-cream-50 px-3 py-3 text-sm font-semibold text-stone-700"
            >
              <Bell className="h-4 w-4 text-harvest-600" />
              {t('nav_notifications')}
            </Link>
            {farmer ? (
              <Link
                to="/profile"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded-xl bg-brand-50 px-3 py-3 text-sm font-semibold text-brand-900"
              >
                <User className="h-4 w-4" />
                {t('nav_profile')}
              </Link>
            ) : (
              <Link
                to="/auth"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center rounded-xl bg-brand-700 px-3 py-3 text-sm font-semibold text-white"
              >
                {t('nav_login')}
              </Link>
            )}
          </nav>
          {farmer && (
            <button
              onClick={handleLogout}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 py-2.5 text-sm font-semibold text-red-700"
            >
              <LogOut className="h-4 w-4" />
              {t('nav_logout')}
            </button>
          )}
        </div>
      )}
    </header>
  );
};
