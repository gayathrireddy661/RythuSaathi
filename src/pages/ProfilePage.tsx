import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, CheckCircle2, ExternalLink, Save, Trash2, User } from 'lucide-react';
import { api } from '../api/client';
import { useApp } from '../context/AppContext';
import { FARMING_TYPES, INDIAN_STATES } from '../data/constants';
import { LANGUAGE_OPTIONS } from '../i18n/translations';
import type { Language } from '../types';

export const ProfilePage: React.FC = () => {
  const { farmer, setFarmer, savedSchemes, refreshSavedSchemes, localizeCategory, localizeFarmingType, t } = useApp();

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
    </div>
  );
};
