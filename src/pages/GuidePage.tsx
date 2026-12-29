import React, { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BookOpenCheck, Building2, ExternalLink, MapPin, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SchemeIcon } from '../components/SchemeIcon';
import { DEMO_OFFICES } from '../data/constants';

export const GuidePage: React.FC = () => {
  const { schemes, localizeScheme, localizeStep, t } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedSlug = searchParams.get('scheme') || schemes[0]?.slug || 'pm-kisan';

  const selectedScheme = useMemo(
    () => schemes.find((s) => s.slug === selectedSlug) || schemes[0],
    [schemes, selectedSlug]
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-100 px-3 py-1 text-xs font-bold text-brand-800">
          <BookOpenCheck className="h-4 w-4" />
          {t('guide_badge')}
        </span>
        <h1 className="mt-2 text-3xl font-extrabold text-brand-950">
          {t('guide_title')}
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          {t('guide_sub')}
        </p>
      </div>

      {/* Scheme pills */}
      <div className="mt-6 flex flex-wrap gap-2">
        {schemes.map((s) => (
          <button
            key={s.slug}
            onClick={() => setSearchParams({ scheme: s.slug })}
            className={`rounded-full px-4 py-2 text-sm font-bold transition ${
              selectedScheme?.slug === s.slug
                ? 'bg-brand-700 text-white shadow-sm'
                : 'border border-stone-200 bg-white text-stone-700 hover:border-brand-300 hover:bg-brand-50'
            }`}
          >
            {s.short_name}
          </button>
        ))}
      </div>

      {selectedScheme && (
        <div className="card mt-6 p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 border-b border-stone-100 pb-6 md:flex-row md:items-center">
            <div className="flex items-start gap-4">
              <SchemeIcon icon={selectedScheme.icon} accent={selectedScheme.accent_color} className="h-14 w-14" />
              <div>
                <h2 className="text-2xl font-extrabold text-brand-950">
                  {localizeScheme(selectedScheme, 'name')}
                </h2>
                <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                  <ShieldCheck className="h-4 w-4" />
                  {selectedScheme.source_name} • {t('last_verified')}: {selectedScheme.last_verified_date}
                </p>
              </div>
            </div>
            <a
              href={selectedScheme.official_url}
              target="_blank"
              rel="noreferrer"
              className="btn-primary shrink-0"
            >
              {t('official_website')}
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>

          <div className="mt-6 space-y-4">
            {selectedScheme.application_steps.map((step) => {
              const ls = localizeStep(step);
              return (
                <div
                  key={step.step_number}
                  className="flex items-start gap-4 rounded-2xl border border-brand-100 bg-cream-50/70 p-4 sm:p-5"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-700 text-base font-extrabold text-white shadow-sm">
                    {step.step_number}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-brand-950">
                      {t('step_label')} {step.step_number}: {ls.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-stone-700">{ls.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link to={`/documents?scheme=${selectedScheme.slug}`} className="btn-secondary !py-2.5 !text-sm">
              {t('doc_checklist')}
            </Link>
            <Link to={`/schemes/${selectedScheme.slug}`} className="btn-secondary !py-2.5 !text-sm">
              {t('view_details')}
            </Link>
          </div>
        </div>
      )}

      {/* Nearby Agriculture Offices & CSCs */}
      <div className="card mt-8 p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="inline-flex items-center gap-2 text-xl font-extrabold text-brand-950">
              <Building2 className="h-5 w-5 text-brand-700" />
              {t('nearby_offices')}
            </h2>
            <p className="mt-1 text-xs text-stone-500">
              {t('nearby_sub')}
            </p>
          </div>
          <a
            href="https://locator.csccloud.in/"
            target="_blank"
            rel="noreferrer"
            className="btn-secondary !px-4 !py-2 !text-sm"
          >
            {t('csc_locator')} <ExternalLink className="h-4 w-4" />
          </a>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {DEMO_OFFICES.map((office) => (
            <div key={office.name} className="rounded-2xl border border-stone-200 bg-cream-50/70 p-4">
              <span className="rounded-full bg-harvest-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-harvest-700">
                {t('sample_demo')}
              </span>
              <h3 className="mt-2 font-bold text-stone-900">{office.name}</h3>
              <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-brand-700">
                <MapPin className="h-3.5 w-3.5" /> {office.location}
              </p>
              <p className="mt-2 text-xs text-stone-600">{office.services}</p>
              <p className="mt-2 text-[11px] font-medium text-stone-500">{office.hours}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
