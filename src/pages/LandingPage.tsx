import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  CheckSquare,
  ClipboardCheck,
  ExternalLink,
  Languages,
  ShieldCheck,
  Sparkles,
  Sprout,
  Volume2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SchemeIcon } from '../components/SchemeIcon';
import { api } from '../api/client';

export const LandingPage: React.FC = () => {
  const { t, schemes, localizeScheme, localizeCategory, setFarmer, farmer } = useApp();
  const navigate = useNavigate();
  const [demoLoading, setDemoLoading] = React.useState(false);

  const handleDemoLogin = async () => {
    setDemoLoading(true);
    try {
      const { farmer: demoFarmer } = await api.demoLogin();
      setFarmer(demoFarmer);
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
      navigate('/auth');
    } finally {
      setDemoLoading(false);
    }
  };

  const featuredSchemes = schemes.slice(0, 6);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-brand-950">
        <div className="absolute inset-0">
          <img
            src="/images/hero-farmer.jpg"
            alt="Indian farmer using a smartphone in a lush green agricultural field"
            className="h-full w-full object-cover object-center opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-brand-950/95 via-brand-950/75 to-brand-950/25" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 md:py-28">
          <div className="max-w-2xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-brand-400/30 bg-brand-900/70 px-4 py-1.5 text-sm font-semibold text-brand-100 backdrop-blur">
              <Sprout className="h-4 w-4 text-brand-400" />
              <span>{t('brand')} • {t('hero_badge')}</span>
            </div>

            <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
              {t('tagline')}
            </h1>

            <p className="mt-5 text-lg leading-relaxed text-brand-50/95 sm:text-xl">
              {t('hero_desc')}
            </p>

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
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-7 py-3.5 text-lg font-semibold text-white backdrop-blur transition hover:bg-white/20"
              >
                {t('explore_schemes')}
              </Link>
            </div>

            {!farmer && (
              <div className="mt-5">
                <button
                  onClick={handleDemoLogin}
                  disabled={demoLoading}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-harvest-100 underline decoration-harvest-500 underline-offset-4 transition hover:text-white"
                >
                  <Sparkles className="h-4 w-4 text-harvest-500" />
                  {demoLoading ? t('starting_demo') : `${t('demo_login')} (${t('demo_login_judges')})`}
                </button>
              </div>
            )}

            <div className="mt-10 grid grid-cols-3 gap-4 border-t border-white/15 pt-6 text-white">
              <div>
                <p className="text-2xl font-extrabold sm:text-3xl">{schemes.length || 8}+</p>
                <p className="text-xs text-brand-200 sm:text-sm">{t('stat_verified')}</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold sm:text-3xl">4</p>
                <p className="text-xs text-brand-200 sm:text-sm">{t('stat_languages')}</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold sm:text-3xl">100%</p>
                <p className="text-xs text-brand-200 sm:text-sm">{t('stat_official')}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Key Features */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-sm font-bold uppercase tracking-wider text-brand-700">
            {t('simple_friendly')}
          </span>
          <h2 className="mt-2 text-3xl font-extrabold text-brand-950 sm:text-4xl">
            {t('key_features')}
          </h2>
          <p className="mt-3 text-base text-stone-600">
            {t('key_features_sub')}
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { icon: ClipboardCheck, title: t('feat1_title'), desc: t('feat1_desc'), color: 'bg-emerald-100 text-emerald-800' },
            { icon: CheckSquare, title: t('feat2_title'), desc: t('feat2_desc'), color: 'bg-amber-100 text-amber-800' },
            { icon: Bot, title: t('feat3_title'), desc: t('feat3_desc'), color: 'bg-blue-100 text-blue-800' },
            { icon: Languages, title: t('feat4_title'), desc: t('feat4_desc'), color: 'bg-purple-100 text-purple-800' },
            { icon: Volume2, title: t('feat5_title'), desc: t('feat5_desc'), color: 'bg-cyan-100 text-cyan-800' },
            { icon: ShieldCheck, title: t('feat6_title'), desc: t('feat6_desc'), color: 'bg-lime-100 text-lime-800' },
          ].map((feat) => {
            const Icon = feat.icon;
            return (
              <div key={feat.title} className="card p-6 transition hover:-translate-y-0.5 hover:shadow-card">
                <div className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl ${feat.color}`}>
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-stone-900">{feat.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">{feat.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section className="border-y border-brand-100 bg-cream-100/80 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-extrabold text-brand-950 sm:text-4xl">
              {t('how_it_works')}
            </h2>
            <p className="mt-3 text-base text-stone-600">
              {t('how_it_works_sub')}
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-4">
            {[
              { step: '1', title: t('step1_title'), desc: t('step1_desc') },
              { step: '2', title: t('step2_title'), desc: t('step2_desc') },
              { step: '3', title: t('step3_title'), desc: t('step3_desc') },
              { step: '4', title: t('step4_title'), desc: t('step4_desc') },
            ].map((item) => (
              <div key={item.step} className="rounded-2xl border border-brand-200/70 bg-white p-6 shadow-sm">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-700 text-lg font-extrabold text-white">
                  {item.step}
                </div>
                <h3 className="mt-4 text-lg font-bold text-brand-950">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Highlighted Government Schemes */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-sm font-bold uppercase tracking-wider text-brand-700">
              {t('verified_source')}
            </span>
            <h2 className="mt-1 text-3xl font-extrabold text-brand-950 sm:text-4xl">
              {t('featured_schemes')}
            </h2>
          </div>
          <Link to="/schemes" className="btn-secondary !py-2.5 !text-sm">
            {t('view_all_schemes')} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featuredSchemes.map((s) => (
            <div key={s.slug} className="card flex flex-col p-6 transition hover:-translate-y-0.5 hover:shadow-card">
              <div className="flex items-start justify-between gap-3">
                <SchemeIcon icon={s.icon} accent={s.accent_color} />
                <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-800">
                  {localizeCategory(s.category)}
                </span>
              </div>
              <h3 className="mt-4 text-lg font-extrabold text-stone-900">
                {localizeScheme(s, 'name')}
              </h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-stone-600">
                {localizeScheme(s, 'simple_summary')}
              </p>
              <div className="mt-5 flex items-center justify-between gap-2 border-t border-stone-100 pt-4">
                <Link
                  to={`/schemes/${s.slug}`}
                  className="text-sm font-bold text-brand-700 hover:text-brand-900"
                >
                  {t('view_details')} →
                </Link>
                <a
                  href={s.official_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-stone-500 hover:text-brand-700"
                >
                  {t('official_short')} <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="mt-14 rounded-3xl bg-gradient-to-br from-brand-800 to-brand-950 p-8 text-white shadow-card sm:p-12">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-brand-100">
                <CheckCircle2 className="h-4 w-4 text-brand-300" />
                {t('cta_badge')}
              </div>
              <h3 className="mt-3 text-2xl font-extrabold sm:text-3xl">
                {t('cta_title')}
              </h3>
              <p className="mt-2 text-sm text-brand-100 sm:text-base">
                {t('disclaimer_short')}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/eligibility" className="btn-accent !px-6 !py-3.5">
                {t('check_eligibility')}
              </Link>
              <Link
                to="/assistant"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3.5 font-semibold text-white hover:bg-white/20"
              >
                <Bot className="h-5 w-5" />
                {t('nav_assistant')}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
