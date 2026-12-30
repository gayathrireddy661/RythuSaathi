import React, { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, ExternalLink } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SchemeIcon } from '../components/SchemeIcon';

export const DocumentsPage: React.FC = () => {
  const { schemes, localizeScheme, localizeDoc, t, isDocUploaded } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedSlug = searchParams.get('scheme') || schemes[0]?.slug || 'pm-kisan';

  const selectedScheme = useMemo(
    () => schemes.find((s) => s.slug === selectedSlug) || schemes[0],
    [schemes, selectedSlug]
  );

  const schemeDocs = selectedScheme?.required_documents || [];
  const availableCount = schemeDocs.filter((d) => Boolean(isDocUploaded(d.doc_key))).length;
  const percentage =
    schemeDocs.length > 0 ? Math.round((availableCount / schemeDocs.length) * 100) : 0;
  const missingDocs = schemeDocs.filter((d) => !isDocUploaded(d.doc_key));
  const isReady = percentage >= 75;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-extrabold text-brand-950">{t('docs_title')}</h1>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Scheme Selector with Percentage */}
        <div className="card p-4">
          <div className="space-y-1.5">
            {schemes.map((s) => {
              const total = s.required_documents.length;
              const done = s.required_documents.filter((d) => Boolean(isDocUploaded(d.doc_key))).length;
              const pct = total > 0 ? Math.round((done / total) * 100) : 0;
              const active = selectedScheme?.slug === s.slug;
              return (
                <button
                  key={s.slug}
                  onClick={() => setSearchParams({ scheme: s.slug })}
                  className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-3 text-left transition ${
                    active ? 'bg-brand-100 text-brand-950' : 'text-stone-700 hover:bg-cream-50'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <SchemeIcon icon={s.icon} accent={s.accent_color} className="h-9 w-9" />
                    <span className="truncate text-sm font-bold">{s.short_name}</span>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
                      pct >= 75 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {pct}%
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Readiness Percentage + Required Documents (No Upload) */}
        <div className="card p-6 sm:p-8 lg:col-span-2">
          {selectedScheme && (
            <>
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-xl font-extrabold text-brand-950 sm:text-2xl">
                  {localizeScheme(selectedScheme, 'name')}
                </h2>
                <div className="text-right">
                  <p
                    className={`text-3xl font-extrabold ${
                      isReady ? 'text-emerald-700' : 'text-amber-600'
                    }`}
                  >
                    {percentage}%
                  </p>
                  <p className="text-xs font-semibold text-stone-500">
                    {availableCount} / {schemeDocs.length}
                  </p>
                </div>
              </div>

              <div className="mt-4 h-3.5 w-full overflow-hidden rounded-full bg-stone-200">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    isReady
                      ? 'bg-gradient-to-r from-emerald-600 to-emerald-500'
                      : 'bg-gradient-to-r from-amber-500 to-amber-400'
                  }`}
                  style={{ width: `${percentage}%` }}
                />
              </div>

              {/* 75% Readiness Badge */}
              <div
                className={`mt-4 flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-sm font-bold ${
                  isReady
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                    : 'border-amber-200 bg-amber-50 text-amber-900'
                }`}
              >
                {isReady ? (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                ) : (
                  <AlertCircle className="h-5 w-5 shrink-0 text-amber-600" />
                )}
                <span>
                  {isReady
                    ? `${percentage}% Ready (Above 75%)`
                    : `${percentage}% Ready — Needs more documents`}
                  {missingDocs.length > 0
                    ? ` • Still needed: ${missingDocs.map((d) => localizeDoc(d).name).join(', ')}`
                    : ' • All required documents available'}
                </span>
              </div>

              {/* Clean Required Documents List */}
              <ul className="mt-6 space-y-2.5">
                {schemeDocs.map((doc) => {
                  const available = Boolean(isDocUploaded(doc.doc_key));
                  const ld = localizeDoc(doc);
                  return (
                    <li
                      key={doc.doc_key}
                      className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3.5 ${
                        available
                          ? 'border-emerald-200 bg-emerald-50/70'
                          : 'border-amber-200 bg-amber-50/50'
                      }`}
                    >
                      <span className="text-base font-bold text-stone-900">{ld.name}</span>
                      {available ? (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Available
                        </span>
                      ) : (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
                          <AlertCircle className="h-3.5 w-3.5" /> Still Needed
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>

              <div className="mt-6 flex flex-wrap gap-3 border-t border-stone-100 pt-5">
                <Link to={`/guide?scheme=${selectedScheme.slug}`} className="btn-primary !py-2.5 !text-sm">
                  {t('nav_guide')}
                </Link>
                <a
                  href={selectedScheme.official_url}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-secondary !py-2.5 !text-sm"
                >
                  {t('official_website')} <ExternalLink className="h-4 w-4" />
                </a>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
