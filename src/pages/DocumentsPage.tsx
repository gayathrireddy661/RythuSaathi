import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, CheckSquare, ExternalLink, ShieldAlert, Square } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SchemeIcon } from '../components/SchemeIcon';

export const DocumentsPage: React.FC = () => {
  const { schemes, getLocalChecklist, updateChecklist, localizeScheme, localizeCategory, localizeDoc, t, farmer } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedSlug = searchParams.get('scheme') || schemes[0]?.slug || 'pm-kisan';
  const [saving, setSaving] = useState(false);

  const selectedScheme = useMemo(
    () => schemes.find((s) => s.slug === selectedSlug) || schemes[0],
    [schemes, selectedSlug]
  );

  const checklist = selectedScheme ? getLocalChecklist(selectedScheme.id) : {};

  const handleToggle = async (docKey: string) => {
    if (!selectedScheme) return;
    setSaving(true);
    try {
      const next = { ...checklist, [docKey]: !checklist[docKey] };
      await updateChecklist(selectedScheme.id, next);
    } finally {
      setSaving(false);
    }
  };

  const totalDocs = selectedScheme?.required_documents.length || 0;
  const readyDocs = selectedScheme
    ? selectedScheme.required_documents.filter((d) => checklist[d.doc_key]).length
    : 0;
  const progress = totalDocs > 0 ? Math.round((readyDocs / totalDocs) * 100) : 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-100 px-3 py-1 text-xs font-bold text-brand-800">
            <CheckSquare className="h-4 w-4" />
            {t('docs_badge')}
          </span>
          <h1 className="mt-2 text-3xl font-extrabold text-brand-950">
            {t('docs_title')}
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            {t('docs_sub')}
          </p>
        </div>
        <span className="text-xs font-medium text-stone-500">
          {farmer ? 'Synced to your farmer account (SQLite)' : 'Saved locally on this device'}
        </span>
      </div>

      {/* Safety Notice */}
      <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-harvest-50 p-4 text-sm text-amber-950">
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-harvest-600" />
        <span>
          <strong>{t('privacy_protection')}:</strong> {t('privacy_note')}
        </span>
      </div>

      {/* Scheme Selector */}
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="card p-4">
          <h2 className="mb-3 px-2 text-sm font-bold uppercase tracking-wider text-stone-500">
            {t('select_scheme')}
          </h2>
          <div className="space-y-1.5">
            {schemes.map((s) => {
              const sCheck = getLocalChecklist(s.id);
              const done = s.required_documents.filter((d) => sCheck[d.doc_key]).length;
              const active = selectedScheme?.slug === s.slug;
              return (
                <button
                  key={s.slug}
                  onClick={() => setSearchParams({ scheme: s.slug })}
                  className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-3 text-left transition ${
                    active ? 'bg-brand-100 text-brand-950' : 'hover:bg-cream-50 text-stone-700'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <SchemeIcon icon={s.icon} accent={s.accent_color} className="h-9 w-9" />
                    <span className="truncate text-sm font-bold">{s.short_name}</span>
                  </div>
                  <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-xs font-bold text-brand-800 shadow-sm">
                    {done}/{s.required_documents.length}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Checklist Panel */}
        <div className="card p-6 sm:p-8 lg:col-span-2">
          {selectedScheme ? (
            <>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-brand-700">
                    {localizeCategory(selectedScheme.category)}
                  </span>
                  <h2 className="mt-1 text-2xl font-extrabold text-brand-950">
                    {localizeScheme(selectedScheme, 'name')}
                  </h2>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-extrabold text-brand-800">{progress}%</p>
                  <p className="text-xs text-stone-500">
                    {readyDocs} / {totalDocs} {t('ready_of')}
                  </p>
                </div>
              </div>

              <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-brand-100">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-brand-600 to-brand-500 transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>

              <div className="mt-6 space-y-3">
                {selectedScheme.required_documents.map((doc) => {
                  const checked = Boolean(checklist[doc.doc_key]);
                  const ld = localizeDoc(doc);
                  return (
                    <button
                      key={doc.doc_key}
                      type="button"
                      disabled={saving}
                      onClick={() => handleToggle(doc.doc_key)}
                      className={`flex w-full items-start gap-3 rounded-2xl border p-4 text-left transition ${
                        checked
                          ? 'border-emerald-300 bg-emerald-50/70'
                          : 'border-stone-200 bg-white hover:border-brand-300'
                      }`}
                    >
                      {checked ? (
                        <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" />
                      ) : (
                        <Square className="mt-0.5 h-6 w-6 shrink-0 text-stone-400" />
                      )}
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span
                            className={`text-base font-bold ${
                              checked ? 'text-emerald-900 line-through decoration-emerald-500/60' : 'text-stone-900'
                            }`}
                          >
                            {ld.name}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                              doc.is_mandatory
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-stone-100 text-stone-600'
                            }`}
                          >
                            {doc.is_mandatory ? t('required') : t('if_applicable')}
                          </span>
                        </div>
                        <p className="mt-1 text-sm text-stone-600">{ld.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 flex flex-wrap gap-3 border-t border-stone-100 pt-5">
                <Link to={`/guide?scheme=${selectedScheme.slug}`} className="btn-primary !py-2.5 !text-sm">
                  {t('next_guide')}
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
          ) : (
            <p className="text-stone-500">Loading schemes...</p>
          )}
        </div>
      </div>
    </div>
  );
};
