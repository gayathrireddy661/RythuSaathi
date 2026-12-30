import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Camera, CheckCircle2, ExternalLink, FileCheck2, Save, Trash2, User } from 'lucide-react';
import { api } from '../api/client';
import { useApp } from '../context/AppContext';
import { FARMING_TYPES, INDIAN_STATES } from '../data/constants';
import { LANGUAGE_OPTIONS } from '../i18n/translations';
import { processDocumentPhoto } from '../utils/imageCheck';
import type { Language } from '../types';

const PROFILE_DOC_OPTIONS = [
  { key: 'aadhaar', label: 'Aadhaar Card' },
  { key: 'bank_passbook', label: 'Bank Passbook' },
  { key: 'land_records', label: 'Land Records' },
  { key: 'photo', label: 'Passport Photo' },
  { key: 'sowing_cert', label: 'Sowing Certificate' },
  { key: 'caste_cert', label: 'Caste / Income Certificate' },
];

export const ProfilePage: React.FC = () => {
  const {
    farmer,
    setFarmer,
    savedSchemes,
    refreshSavedSchemes,
    localizeCategory,
    localizeFarmingType,
    t,
    isDocUploaded,
    uploadDocPhoto,
    deleteDocPhoto,
  } = useApp();
  const [docError, setDocError] = useState('');
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);

  const handleDocUpdate = async (docKey: string, file?: File | null) => {
    if (!file) return;
    setDocError('');
    setUploadingKey(docKey);
    try {
      const processed = await processDocumentPhoto(file, docKey);
      await uploadDocPhoto({
        doc_key: docKey,
        file_name: processed.file_name,
        mime_type: processed.mime_type,
        image_data: processed.image_data,
      });
    } catch (err) {
      setDocError(err instanceof Error ? err.message : 'Could not update document photo.');
    } finally {
      setUploadingKey(null);
    }
  };

  const [form, setForm] = useState({
    name: farmer?.name || '',
    state: farmer?.state || 'Telangana',
    district: farmer?.district || '',
    village: farmer?.village || '',
    land_size_acres: String(farmer?.land_size_acres ?? 0),
    farming_type: farmer?.farming_type || 'Food Crops',
    farmer_category: farmer?.farmer_category || 'individual',
    owns_land: farmer?.owns_land || 'yes',
    has_bank_account: farmer?.has_bank_account || 'yes',
    preferred_language: (farmer?.preferred_language || 'en') as Language,
  });

  const [saving, setSaving] = useState(false);
  const [savedOk, setSavedOk] = useState(false);

  if (!farmer) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="card p-10">
          <User className="mx-auto h-12 w-12 text-brand-700" />
          <h1 className="mt-4 text-2xl font-extrabold text-brand-950">{t('profile_title')}</h1>
          <p className="mt-2 text-sm text-stone-600">
            {t('profile_login_msg')}
          </p>
          <Link to="/auth" className="btn-primary mt-6">
            {t('go_login')}
          </Link>
        </div>
      </div>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedOk(false);
    try {
      const res = await api.updateFarmer(farmer.id, {
        ...form,
        land_size_acres: Number(form.land_size_acres) || 0,
      });
      setFarmer(res.farmer);
      setSavedOk(true);
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveSaved = async (schemeId: number) => {
    await api.removeSavedScheme(farmer.id, schemeId);
    await refreshSavedSchemes(farmer.id);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="grid gap-6 lg:grid-cols-3">
        <form onSubmit={handleSave} className="card p-6 sm:p-8 lg:col-span-2">
          <div className="flex items-center justify-between gap-4 border-b border-stone-100 pb-5">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-100 text-brand-800">
                <User className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-2xl font-extrabold text-brand-950">{t('profile_title')}</h1>
                <p className="text-xs text-stone-500">{t('mobile_number')}: {farmer.mobile}</p>
              </div>
            </div>
            {farmer.is_demo ? (
              <span className="rounded-full bg-harvest-100 px-3 py-1 text-xs font-bold text-harvest-700">
                {t('demo_account')}
              </span>
            ) : null}
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">{t('farmer_name')}</label>
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">{t('state')}</label>
              <select
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                className="input-field"
              >
                {INDIAN_STATES.map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-text">{t('district')}</label>
              <input
                value={form.district}
                onChange={(e) => setForm({ ...form, district: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">{t('village')}</label>
              <input
                value={form.village}
                onChange={(e) => setForm({ ...form, village: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">{t('land_size')}</label>
              <input
                type="number"
                step="0.1"
                min="0"
                value={form.land_size_acres}
                onChange={(e) => setForm({ ...form, land_size_acres: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">{t('farming_type')}</label>
              <select
                value={form.farming_type}
                onChange={(e) => setForm({ ...form, farming_type: e.target.value })}
                className="input-field"
              >
                {FARMING_TYPES.map((ft) => (
                  <option key={ft} value={ft}>{localizeFarmingType(ft)}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-text">{t('elig_q3')}</label>
              <select
                value={form.owns_land}
                onChange={(e) => setForm({ ...form, owns_land: e.target.value })}
                className="input-field"
              >
                <option value="yes">{t('yes_own_land')}</option>
                <option value="no">{t('no_own_land')}</option>
                <option value="unsure">{t('unsure_land')}</option>
              </select>
            </div>
            <div>
              <label className="label-text">{t('preferred_lang')}</label>
              <select
                value={form.preferred_language}
                onChange={(e) => setForm({ ...form, preferred_language: e.target.value as Language })}
                className="input-field"
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.label} ({opt.native})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button type="submit" disabled={saving} className="btn-primary">
              <Save className="h-4 w-4" />
              {saving ? t('saving') : t('save_changes')}
            </button>
            {savedOk && (
              <span className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" /> {t('profile_updated')}
              </span>
            )}
          </div>
        </form>

        {/* Saved Schemes Sidebar */}
        <div className="card p-6">
          <h2 className="inline-flex items-center gap-2 text-lg font-extrabold text-brand-950">
            <Bookmark className="h-5 w-5 text-brand-700" />
            {t('saved_schemes')} ({savedSchemes.length})
          </h2>
          {savedSchemes.length === 0 ? (
            <p className="mt-3 text-sm text-stone-500">
              {t('no_saved_yet')}
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {savedSchemes.map((s) => (
                <div key={s.id} className="rounded-xl border border-stone-200 bg-cream-50/70 p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Link
                        to={`/schemes/${s.slug}`}
                        className="text-sm font-bold text-brand-900 hover:underline"
                      >
                        {s.short_name}
                      </Link>
                      <p className="text-xs text-stone-500">{s.category ? localizeCategory(s.category) : ''}</p>
                    </div>
                    <button
                      onClick={() => handleRemoveSaved(s.scheme_id)}
                      title="Remove"
                      className="rounded-lg p-1 text-stone-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs">
                    <Link
                      to={`/documents?scheme=${s.slug}`}
                      className="font-semibold text-brand-700 hover:underline"
                    >
                      {t('checklist_link')}
                    </Link>
                    {s.official_url && (
                      <a
                        href={s.official_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-stone-500 hover:text-brand-700"
                      >
                        {t('portal_short')} <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* My Documents Box — view & update documents collected at registration/login */}
      <div className="card mt-6 p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-100 text-brand-800">
              <FileCheck2 className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-brand-950">My Documents</h2>
              <p className="text-xs text-stone-500">
                Documents collected at registration (image quality checked) — update or replace them anytime. Official authenticity requires UIDAI / DigiLocker verification.
              </p>
            </div>
          </div>
          <Link to="/documents" className="text-sm font-bold text-brand-700 hover:underline">
            View Scheme Readiness →
          </Link>
        </div>

        {docError && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
            {docError}
          </div>
        )}

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PROFILE_DOC_OPTIONS.map((doc) => {
            const uploaded = isDocUploaded(doc.key);
            const isBusy = uploadingKey === doc.key;
            return (
              <div
                key={doc.key}
                className={`rounded-2xl border p-4 ${
                  uploaded
                    ? 'border-emerald-200 bg-emerald-50/50'
                    : 'border-stone-200 bg-cream-50/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold text-stone-900">{doc.label}</p>
                  {uploaded ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                      <CheckCircle2 className="h-3 w-3" /> Saved
                    </span>
                  ) : (
                    <span className="rounded-full bg-stone-200 px-2 py-0.5 text-[10px] font-bold text-stone-600">
                      Not Uploaded
                    </span>
                  )}
                </div>

                {uploaded && (
                  <img
                    src={uploaded.image_data}
                    alt={doc.label}
                    className="mt-3 h-28 w-full rounded-xl object-cover shadow-sm"
                  />
                )}

                <div className="mt-3 flex items-center gap-2">
                  <label className="btn-secondary flex-1 cursor-pointer !px-3 !py-2 !text-xs">
                    <Camera className="h-3.5 w-3.5" />
                    {isBusy ? 'Saving...' : uploaded ? 'Update Photo' : 'Upload Photo'}
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      className="hidden"
                      onChange={(e) => handleDocUpdate(doc.key, e.target.files?.[0])}
                    />
                  </label>
                  {uploaded && (
                    <button
                      type="button"
                      onClick={() => deleteDocPhoto(doc.key)}
                      title="Remove photo"
                      className="rounded-xl border border-red-200 bg-red-50 p-2 text-red-600 hover:bg-red-100"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
