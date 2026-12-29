import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  BookmarkCheck,
  ExternalLink,
  Scale,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SchemeIcon } from '../components/SchemeIcon';
import { SCHEME_CATEGORIES } from '../data/constants';

export const SchemesPage: React.FC = () => {
  const {
    schemes,
    localizeScheme,
    localizeCategory,
    t,
    isSchemeSaved,
    toggleSaveScheme,
    compareSlugs,
    toggleCompare,
    farmer,
    loadingSchemes,
  } = useApp();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [onlyRecent, setOnlyRecent] = useState(false);

  const filtered = useMemo(() => {
    return schemes.filter((s) => {
      if (category !== 'All' && s.category !== category) return false;
      if (onlyRecent && !s.is_recently_added) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const hay = `${s.name} ${s.short_name} ${s.category} ${s.simple_summary} ${s.benefits}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }, [schemes, category, onlyRecent, search]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="text-sm font-bold uppercase tracking-wider text-brand-700">
            {t('schemes_badge')}
          </span>
          <h1 className="mt-1 text-3xl font-extrabold text-brand-950">
            {t('schemes_title')}
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            {t('schemes_sub')}
          </p>
        </div>
        <Link to="/eligibility" className="btn-primary !py-2.5 !text-sm">
          {t('check_eligibility')}
        </Link>
      </div>

      {/* Search & Filters */}
      <div className="card mt-6 p-4 sm:p-5">
        <div className="flex flex-col gap-3 md:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('search_placeholder')}
              className="input-field !pl-11"
            />
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-stone-200 bg-cream-50 px-4 py-2.5 text-sm font-semibold text-stone-700">
            <input
              type="checkbox"
              checked={onlyRecent}
              onChange={(e) => setOnlyRecent(e.target.checked)}
              className="h-4 w-4 rounded accent-brand-700"
            />
            {t('recently_added')}
          </label>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {SCHEME_CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                category === cat
                  ? 'bg-brand-700 text-white shadow-sm'
                  : 'border border-stone-200 bg-white text-stone-700 hover:border-brand-300 hover:bg-brand-50'
              }`}
            >
              {localizeCategory(cat)}
            </button>
          ))}
        </div>
      </div>

      {/* Results Count */}
      <div className="mt-5 flex items-center justify-between text-sm text-stone-600">
        <span>
          {t('showing')} <strong>{filtered.length}</strong>
        </span>
        {!farmer && (
          <span className="text-xs text-stone-500">
            Tip: <Link to="/auth" className="font-bold text-brand-700 underline">Sign in</Link> to save schemes permanently.
          </span>
        )}
      </div>

      {loadingSchemes && schemes.length === 0 ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card h-64 animate-pulse bg-stone-100" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="card mt-8 p-12 text-center">
          <p className="text-lg font-bold text-stone-800">{t('no_schemes_match')}</p>
          <button
            onClick={() => {
              setSearch('');
              setCategory('All');
              setOnlyRecent(false);
            }}
            className="btn-secondary mt-4 !py-2 !text-sm"
          >
            {t('reset_filters')}
          </button>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((s) => {
            const saved = isSchemeSaved(s.id);
            const comparing = compareSlugs.includes(s.slug);
            return (
              <div key={s.slug} className="card flex flex-col p-6 transition hover:-translate-y-0.5 hover:shadow-card">
                <div className="flex items-start justify-between gap-3">
                  <SchemeIcon icon={s.icon} accent={s.accent_color} />
                  <div className="flex items-center gap-1.5">
                    {s.is_recently_added && (
                      <span className="rounded-full bg-harvest-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-harvest-700">
                        {t('new_badge')}
                      </span>
                    )}
                    <button
                      onClick={() => toggleSaveScheme(s)}
                      title={saved ? t('saved') : t('save_scheme')}
                      className={`rounded-lg p-1.5 transition ${
                        saved
                          ? 'bg-brand-100 text-brand-800'
                          : 'text-stone-400 hover:bg-stone-100 hover:text-brand-700'
                      }`}
                    >
                      {saved ? <BookmarkCheck className="h-5 w-5" /> : <Bookmark className="h-5 w-5" />}
                    </button>
                  </div>
                </div>

                <div className="mt-3">
                  <span className="rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-bold text-brand-800">
                    {localizeCategory(s.category)}
                  </span>
                </div>

                <h2 className="mt-3 text-lg font-extrabold text-stone-900">
                  {localizeScheme(s, 'name')}
                </h2>

                <p className="mt-2 flex-1 text-sm leading-relaxed text-stone-600">
                  {localizeScheme(s, 'simple_summary')}
                </p>

                <div className="mt-4 flex items-center gap-1.5 text-xs text-emerald-700">
                  <ShieldCheck className="h-4 w-4 shrink-0" />
                  <span>
                    {t('last_verified')}: {s.last_verified_date}
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-stone-100 pt-4">
                  <Link
                    to={`/schemes/${s.slug}`}
                    className="btn-primary flex-1 !px-3 !py-2 !text-sm"
                  >
                    {t('view_details')}
                  </Link>
                  <button
                    onClick={() => toggleCompare(s.slug)}
                    className={`inline-flex items-center gap-1 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                      comparing
                        ? 'border-brand-700 bg-brand-50 text-brand-800'
                        : 'border-stone-200 bg-white text-stone-600 hover:border-brand-300'
                    }`}
                  >
                    <Scale className="h-3.5 w-3.5" />
                    {comparing ? t('added') : t('compare')}
                  </button>
                  <a
                    href={s.official_url}
                    target="_blank"
                    rel="noreferrer"
                    title={t('official_website')}
                    className="rounded-xl border border-stone-200 p-2 text-stone-600 hover:border-brand-300 hover:text-brand-800"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
