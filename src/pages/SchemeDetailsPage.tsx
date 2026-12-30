import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  CheckSquare,
  ExternalLink,
  ShieldAlert,
  ShieldCheck,
  Volume2,
  VolumeX,
  WifiOff,
} from 'lucide-react';
import { api } from '../api/client';
import { useApp } from '../context/AppContext';
import { SchemeIcon } from '../components/SchemeIcon';
import type { Scheme } from '../types';

export const SchemeDetailsPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { schemes, localizeScheme, localizeCategory, localizeDoc, localizeStep, t, isSchemeSaved, toggleSaveScheme, language, isDocUploaded } = useApp();
  const [scheme, setScheme] = useState<Scheme | null>(() => {
    const found = schemes.find((s) => s.slug === slug);
    if (found) return found;
    try {
      const cached = localStorage.getItem(`rythusaathi_scheme_${slug}`);
      return cached ? JSON.parse(cached) : null;
    } catch {
      return null;
    }
  });
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    if (!slug) return;
    const fromCtx = schemes.find((s) => s.slug === slug);
    if (fromCtx) {
      setScheme(fromCtx);
      localStorage.setItem(`rythusaathi_scheme_${slug}`, JSON.stringify(fromCtx));
      return;
    }
    api
      .getScheme(slug)
      .then((res) => {
        setScheme(res.scheme);
        localStorage.setItem(`rythusaathi_scheme_${slug}`, JSON.stringify(res.scheme));
      })
      .catch(() => null);
  }, [slug, schemes]);

  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    };
  }, []);

  if (!scheme) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <p className="text-lg font-bold text-stone-800">Scheme not found.</p>
        <Link to="/schemes" className="btn-primary mt-4">
          Back to Schemes
        </Link>
      </div>
    );
  }

  const saved = isSchemeSaved(scheme.id);

  const toggleSpeak = () => {
    if (!('speechSynthesis' in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const text = `${localizeScheme(scheme, 'name')}. ${localizeScheme(scheme, 'simple_summary')}. Benefits: ${localizeScheme(scheme, 'benefits')}`;
    const utter = new SpeechSynthesisUtterance(text);
    const langMap: Record<string, string> = { en: 'en-IN', te: 'te-IN', kn: 'kn-IN', hi: 'hi-IN' };
    utter.lang = langMap[language] || 'en-IN';
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utter);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <Link
        to="/schemes"
        className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-900"
      >
        <ArrowLeft className="h-4 w-4" />
        {t('back_schemes')}
      </Link>

      {/* Header Card */}
      <div className="card p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-start">
          <div className="flex items-start gap-4">
            <SchemeIcon icon={scheme.icon} accent={scheme.accent_color} className="h-14 w-14" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-brand-100 px-3 py-1 text-xs font-bold text-brand-800">
                  {localizeCategory(scheme.category)}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {t('verified_source')}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-3 py-1 text-xs font-medium text-stone-600">
                  <WifiOff className="h-3.5 w-3.5" />
                  {t('offline_ready')}
                </span>
              </div>
              <h1 className="mt-3 text-2xl font-extrabold text-brand-950 sm:text-3xl">
                {localizeScheme(scheme, 'name')}
              </h1>
              <p className="mt-1 text-sm font-medium text-stone-500">{scheme.ministry}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button onClick={toggleSpeak} className="btn-secondary !px-4 !py-2.5 !text-sm">
              {speaking ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              {speaking ? t('stop_reading') : t('read_aloud')}
            </button>
            <button
              onClick={() => toggleSaveScheme(scheme)}
              className="btn-secondary !px-4 !py-2.5 !text-sm"
            >
              {saved ? <BookmarkCheck className="h-4 w-4 text-brand-700" /> : <Bookmark className="h-4 w-4" />}
              {saved ? t('saved') : t('save_scheme')}
            </button>
          </div>
        </div>

        <p className="mt-6 text-base leading-relaxed text-stone-700">
          {localizeScheme(scheme, 'simple_summary')}
        </p>

        <div className="mt-6 rounded-2xl border border-brand-200 bg-brand-50/70 p-5">
          <h2 className="text-sm font-bold uppercase tracking-wider text-brand-800">{t('key_benefits')}</h2>
          <p className="mt-2 text-base font-medium leading-relaxed text-brand-950">
            {localizeScheme(scheme, 'benefits')}
          </p>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href={scheme.official_url}
            target="_blank"
            rel="noreferrer"
            className="btn-primary"
          >
            {t('official_website')}
            <ExternalLink className="h-4 w-4" />
          </a>
          <Link to={`/documents?scheme=${scheme.slug}`} className="btn-secondary">
            <CheckSquare className="h-4 w-4" />
            {t('doc_checklist')}
          </Link>
          <Link to={`/guide?scheme=${scheme.slug}`} className="btn-secondary">
            {t('nav_guide')}
          </Link>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-stone-100 pt-4 text-xs text-stone-500">
          <span>
            <strong>{t('source')}:</strong> {scheme.source_name}
          </span>
          <span>
            <strong>{t('last_verified')}:</strong> {scheme.last_verified_date}
          </span>
        </div>
      </div>

      {/* Details Grid */}
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        {/* Eligibility */}
        <div className="card p-6">
          <h2 className="text-xl font-extrabold text-brand-950">{t('eligibility_criteria')}</h2>
          <ul className="mt-4 space-y-3">
            {scheme.eligibility_criteria.map((c) => (
              <li key={c.id} className="flex items-start gap-2.5 text-sm text-stone-700">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" />
                <div>
                  <p className="font-semibold text-stone-900">{c.description}</p>
                  {c.verification_note && (
                    <p className="mt-0.5 text-xs text-stone-500">{c.verification_note}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
          <Link to="/eligibility" className="btn-secondary mt-5 w-full !py-2.5 !text-sm">
            {t('check_eligibility')}
          </Link>
        </div>

        {/* Required Documents */}
        <div className="card p-6">
          <h2 className="text-xl font-extrabold text-brand-950">{t('required_documents')}</h2>
          <ul className="mt-4 space-y-3">
            {scheme.required_documents.map((d) => {
              const ld = localizeDoc(d);
              const uploaded = Boolean(isDocUploaded(d.doc_key));
              return (
                <li
                  key={d.id}
                  className={`rounded-xl border p-3 ${
                    uploaded
                      ? 'border-emerald-200 bg-emerald-50/70'
                      : 'border-harvest-500/40 bg-harvest-50/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-stone-900">{ld.name}</span>
                    {uploaded ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-800">
                        <CheckCircle2 className="h-3 w-3" /> Already Uploaded
                      </span>
                    ) : (
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-800">
                        Upload Needed
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-stone-600">{ld.desc}</p>
                </li>
              );
            })}
          </ul>
          <Link to={`/documents?scheme=${scheme.slug}`} className="btn-primary mt-4 w-full !py-2.5 !text-sm">
            Upload Missing Documents
          </Link>
        </div>
      </div>

      {/* Step-by-Step Application Procedure */}
      <div className="card mt-6 p-6 sm:p-8">
        <h2 className="text-xl font-extrabold text-brand-950">{t('app_procedure')}</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {scheme.application_steps.map((st) => {
            const ls = localizeStep(st);
            return (
              <div key={st.id} className="rounded-2xl border border-brand-100 bg-brand-50/40 p-4">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand-700 text-sm font-extrabold text-white">
                  {st.step_number}
                </span>
                <h3 className="mt-3 font-bold text-brand-950">{ls.title}</h3>
                <p className="mt-1 text-sm text-stone-600">{ls.desc}</p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-harvest-50 p-4 text-xs text-amber-900">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-harvest-600" />
        <span>
          <strong>Important:</strong> {t('disclaimer_short')} {t('privacy_note')}
        </span>
      </div>
    </div>
  );
};
