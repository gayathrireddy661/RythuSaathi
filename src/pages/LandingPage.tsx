import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  CheckSquare,
  ClipboardCheck,
  Sprout,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SchemeIcon } from '../components/SchemeIcon';

export const LandingPage: React.FC = () => {
  const { t, schemes, localizeScheme, farmer } = useApp();

  const featuredSchemes = schemes.slice(0, 6);

  return (
    <div>
      {/* Clean Hero Section */}
      <section className="relative overflow-hidden bg-brand-950">
        <div className="absolute inset-0">
          <img
            src="/images/hero-farmer.jpg"
            alt="Indian farmer in a green agricultural field"
            className="h-full w-full object-cover object-center opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-brand-950/90 via-brand-950/60 to-transparent" />
        </div>

        <div className="relative mx-auto max-w-6xl px-4 py-20 sm:px-6 md:py-28">
          <div className="max-w-lg">
            <h1 className="text-4xl font-extrabold leading-tight text-white sm:text-5xl">
              {t('tagline')}
            </h1>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to={farmer ? '/dashboard' : '/auth'}
                className="btn-primary !bg-brand-500 !px-7 !py-3.5 !text-lg hover:!bg-brand-400"
              >
                {t('get_started')}
                <ArrowRight className="h-5 w-5" />
              </Link>
              <Link
                to="/schemes"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/40 bg-white/15 px-7 py-3.5 text-lg font-semibold text-white backdrop-blur transition hover:bg-white/25"
              >
                {t('explore_schemes')}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Big Easy Action Buttons */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {[
            { icon: ClipboardCheck, label: t('nav_eligibility'), color: 'bg-emerald-100 text-emerald-800', to: '/eligibility' },
            { icon: Sprout, label: t('nav_schemes'), color: 'bg-brand-100 text-brand-800', to: '/schemes' },
            { icon: CheckSquare, label: t('nav_documents'), color: 'bg-amber-100 text-amber-800', to: '/documents' },
            { icon: Bot, label: t('nav_assistant'), color: 'bg-blue-100 text-blue-800', to: '/assistant' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className="card flex flex-col items-center gap-3 p-6 text-center transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-card"
              >
                <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ${item.color}`}>
                  <Icon className="h-7 w-7" />
                </div>
                <span className="text-base font-extrabold text-brand-950">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Simple Scheme Cards */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-extrabold text-brand-950 sm:text-3xl">
            {t('featured_schemes')}
          </h2>
          <Link to="/schemes" className="text-sm font-bold text-brand-700 hover:underline">
            {t('view_all')} →
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featuredSchemes.map((s) => (
            <Link
              key={s.slug}
              to={`/schemes/${s.slug}`}
              className="card flex items-center gap-4 p-5 transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-card"
            >
              <SchemeIcon icon={s.icon} accent={s.accent_color} className="h-12 w-12" />
              <div className="min-w-0 flex-1">
                <h3 className="truncate text-base font-extrabold text-stone-900">
                  {localizeScheme(s, 'name')}
                </h3>
                <span className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-brand-700">
                  {t('view_details')} <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};
