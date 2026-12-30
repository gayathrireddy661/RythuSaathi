import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  HelpCircle,
  RefreshCw,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import { api } from '../api/client';
import { useApp } from '../context/AppContext';
import { PaymentModal } from '../components/PaymentModal';
import { FARMING_TYPES, INDIAN_STATES } from '../data/constants';
import type { EligibilityResponse, EligibilityResultItem } from '../types';

export const EligibilityPage: React.FC = () => {
  const { farmer, t, localizeCategory, localizeFarmingType, localizeDoc } = useApp();
  const [showAssistModal, setShowAssistModal] = useState(false);

  const [form, setForm] = useState({
    state: farmer?.state || 'Telangana',
    district: farmer?.district || '',
    owns_land: farmer?.owns_land || 'yes',
    land_size_acres: farmer?.land_size_acres !== undefined ? String(farmer.land_size_acres) : '2',
    farming_type: farmer?.farming_type || 'Food Crops',
    farmer_category: farmer?.farmer_category || 'individual',
    has_bank_account: farmer?.has_bank_account || 'yes',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<EligibilityResponse | null>(null);
  const [activeTab, setActiveTab] = useState<'potentially_eligible' | 'more_info_required' | 'not_eligible'>('potentially_eligible');

  const runCheck = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await api.checkEligibility({
        ...form,
        land_size_acres: form.land_size_acres === '' ? null : Number(form.land_size_acres),
      });
      setResult(res);
      if (res.results.potentially_eligible.length > 0) setActiveTab('potentially_eligible');
      else if (res.results.more_info_required.length > 0) setActiveTab('more_info_required');
      else setActiveTab('not_eligible');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not evaluate eligibility.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await runCheck();
  };

  const renderCard = (item: EligibilityResultItem) => {
    const badgeStyles = {
      potentially_eligible: 'bg-emerald-100 text-emerald-800',
      more_info_required: 'bg-amber-100 text-amber-800',
      not_eligible: 'bg-red-100 text-red-800',
    };
    const Icon =
      item.status === 'potentially_eligible'
        ? CheckCircle2
        : item.status === 'more_info_required'
        ? HelpCircle
        : XCircle;

    return (
      <div key={item.slug} className="card p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-700">
              {localizeCategory(item.category)}
            </span>
            <h3 className="mt-1 text-xl font-extrabold text-brand-950">{item.name}</h3>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${badgeStyles[item.status]}`}
          >
            <Icon className="h-4 w-4" />
            {item.status === 'potentially_eligible'
              ? t('potentially_eligible')
              : item.status === 'more_info_required'
              ? t('more_info_required')
              : t('not_eligible')}
          </span>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-stone-700">{item.summary_reason}</p>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {item.satisfied_conditions.length > 0 && (
            <div className="rounded-xl bg-emerald-50/70 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                {t('conditions_satisfied')}
              </p>
              <ul className="mt-2 space-y-1.5 text-sm text-emerald-950">
                {item.satisfied_conditions.map((c, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {item.failed_conditions.length > 0 && (
            <div className="rounded-xl bg-red-50/70 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-red-800">
                {t('conditions_failed')}
              </p>
              <ul className="mt-2 space-y-1.5 text-sm text-red-950">
                {item.failed_conditions.map((c, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {item.verify_conditions.length > 0 && (
            <div className="rounded-xl bg-amber-50/70 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-amber-800">
                {t('conditions_verify')}
              </p>
              <ul className="mt-2 space-y-1.5 text-sm text-amber-950">
                {item.verify_conditions.map((c, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="mt-4 rounded-xl border border-stone-200 bg-cream-50/70 p-3.5 text-xs text-stone-700">
          <strong>{t('required_documents')}:</strong>{' '}
          {item.required_documents.map((d) => localizeDoc(d).name).join(' • ')}
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <Link to={`/guide?scheme=${item.slug}`} className="btn-primary !px-4 !py-2 !text-sm">
            {t('how_to_apply')}
          </Link>
          <Link to={`/documents?scheme=${item.slug}`} className="btn-secondary !px-4 !py-2 !text-sm">
            {t('doc_checklist')}
          </Link>
          <a
            href={item.official_url}
            target="_blank"
            rel="noreferrer"
            className="btn-secondary !px-4 !py-2 !text-sm"
          >
            {t('official_website')} <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    );
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="max-w-3xl">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-100 px-3 py-1 text-xs font-bold text-brand-800">
          <ClipboardCheck className="h-4 w-4" />
          {t('elig_badge')}
        </span>
        <h1 className="mt-2 text-3xl font-extrabold text-brand-950">
          {t('elig_title')}
        </h1>
        <p className="mt-2 text-sm text-stone-600 sm:text-base">
          {t('elig_sub')}
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="card mt-6 p-6 sm:p-8">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="label-text">{t('elig_q1')}</label>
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
            <label className="label-text">{t('elig_q2')}</label>
            <input
              type="text"
              placeholder="e.g., Nalgonda"
              value={form.district}
              onChange={(e) => setForm({ ...form, district: e.target.value })}
              className="input-field"
            />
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
            <label className="label-text">{t('elig_q4')}</label>
            <input
              type="number"
              min="0"
              step="0.1"
              placeholder="e.g., 2.5"
              value={form.land_size_acres}
              onChange={(e) => setForm({ ...form, land_size_acres: e.target.value })}
              className="input-field"
            />
          </div>

          <div>
            <label className="label-text">{t('elig_q5')}</label>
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
            <label className="label-text">{t('elig_q6')}</label>
            <select
              value={form.farmer_category}
              onChange={(e) => setForm({ ...form, farmer_category: e.target.value })}
              className="input-field"
            >
              <option value="individual">{t('individual_farmer')}</option>
              <option value="group">{t('group_farmer')}</option>
              <option value="unsure">{t('not_sure')}</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="label-text">{t('elig_q7')}</label>
            <div className="grid grid-cols-3 gap-3">
              {[
                { val: 'yes', label: t('yes_bank') },
                { val: 'no', label: t('no_bank') },
                { val: 'unsure', label: t('unsure_bank') },
              ].map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => setForm({ ...form, has_bank_account: opt.val })}
                  className={`rounded-xl border px-3 py-3 text-sm font-semibold transition ${
                    form.has_bank_account === opt.val
                      ? 'border-brand-700 bg-brand-50 text-brand-900 ring-2 ring-brand-500/20'
                      : 'border-stone-200 bg-white text-stone-700 hover:bg-cream-50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button type="submit" disabled={loading} className="btn-primary !px-8">
            <ClipboardCheck className="h-5 w-5" />
            {loading ? t('checking_schemes') : t('check_eligibility')}
          </button>
          {result && (
            <button
              type="button"
              onClick={() => setResult(null)}
              className="btn-secondary !px-5"
            >
              <RefreshCw className="h-4 w-4" />
              {t('reset_results')}
            </button>
          )}
        </div>
      </form>

      {/* Results Section */}
      {result && (
        <div className="mt-8">
          <div className="mb-5 flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-harvest-50 p-4 text-sm text-amber-950">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-harvest-600" />
            <span>
              <strong>{t('important_notice')}:</strong> {t('disclaimer_short')}
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <button
              onClick={() => setActiveTab('potentially_eligible')}
              className={`rounded-2xl border p-4 text-left transition ${
                activeTab === 'potentially_eligible'
                  ? 'border-emerald-600 bg-emerald-50 shadow-sm'
                  : 'border-stone-200 bg-white hover:bg-emerald-50/40'
              }`}
            >
              <p className="text-sm font-bold text-emerald-800">{t('potentially_eligible')}</p>
              <p className="mt-1 text-3xl font-extrabold text-emerald-700">
                {result.counts.potentially_eligible}
              </p>
            </button>
            <button
              onClick={() => setActiveTab('more_info_required')}
              className={`rounded-2xl border p-4 text-left transition ${
                activeTab === 'more_info_required'
                  ? 'border-amber-500 bg-amber-50 shadow-sm'
                  : 'border-stone-200 bg-white hover:bg-amber-50/40'
              }`}
            >
              <p className="text-sm font-bold text-amber-800">{t('more_info_required')}</p>
              <p className="mt-1 text-3xl font-extrabold text-amber-700">
                {result.counts.more_info_required}
              </p>
            </button>
            <button
              onClick={() => setActiveTab('not_eligible')}
              className={`rounded-2xl border p-4 text-left transition ${
                activeTab === 'not_eligible'
                  ? 'border-red-500 bg-red-50 shadow-sm'
                  : 'border-stone-200 bg-white hover:bg-red-50/40'
              }`}
            >
              <p className="text-sm font-bold text-red-800">{t('not_eligible')}</p>
              <p className="mt-1 text-3xl font-extrabold text-red-700">
                {result.counts.not_eligible}
              </p>
            </button>
          </div>

          <div className="mt-6 space-y-5">
            {result.results[activeTab].length === 0 ? (
              <div className="card p-10 text-center text-stone-600">
                {t('no_elig_category')}
              </div>
            ) : (
              result.results[activeTab].map(renderCard)
            )}
          </div>

          {/* Free Service vs Optional Premium Assistance */}
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            <div className="card border-brand-200 bg-brand-50/60 p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-extrabold text-brand-950">Free Service</h3>
                <span className="rounded-full bg-brand-700 px-3 py-1 text-sm font-extrabold text-white">
                  ₹0
                </span>
              </div>
              <ul className="mt-4 space-y-2 text-sm text-brand-950">
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-600" /> Browse government schemes</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-600" /> Enter basic details & check eligibility</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-600" /> View scheme benefits & documents</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-600" /> Get official .gov.in application links</li>
              </ul>
            </div>

            <div className="card border-harvest-500/40 bg-harvest-50/50 p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-extrabold text-brand-950">Optional Human Assistance</h3>
                <span className="rounded-full bg-harvest-500 px-3 py-1 text-sm font-extrabold text-white">
                  ₹49
                </span>
              </div>
              <ul className="mt-4 space-y-2 text-sm text-stone-800">
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-harvest-600" /> Personalized application guidance</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-harvest-600" /> Help understanding required documents</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-harvest-600" /> Assisted application support</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-harvest-600" /> Support from a trained representative</li>
              </ul>
              <button
                type="button"
                onClick={() => setShowAssistModal(true)}
                className="btn-accent mt-5 w-full !py-2.5 !text-sm"
              >
                Request Optional Assistance (₹49)
              </button>
            </div>
          </div>

          <PaymentModal
            open={showAssistModal}
            planKey="eligibility_49"
            onClose={() => setShowAssistModal(false)}
          />
        </div>
      )}
    </div>
  );
};
