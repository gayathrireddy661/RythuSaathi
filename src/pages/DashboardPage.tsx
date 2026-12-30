import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  Bookmark,
  Bot,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  MapPin,
  Phone,
  Sprout,
  Users,
} from 'lucide-react';
import { api } from '../api/client';
import { useApp } from '../context/AppContext';
import { SchemeIcon } from '../components/SchemeIcon';
import { NEARBY_SERVICES } from '../data/constants';
import type { EligibilityResponse } from '../types';

export const DashboardPage: React.FC = () => {
  const { farmer, schemes, notifications, savedSchemes, localizeScheme, localizeCategory, t } = useApp();
  const [eligSummary, setEligSummary] = useState<EligibilityResponse | null>(null);

  useEffect(() => {
    if (!schemes.length) return;
    const answers = farmer
      ? {
          state: farmer.state,
          district: farmer.district,
          owns_land: farmer.owns_land,
          land_size_acres: farmer.land_size_acres,
          farming_type: farmer.farming_type,
          farmer_category: farmer.farmer_category,
          has_bank_account: farmer.has_bank_account,
        }
      : {
          state: 'Telangana',
          district: '',
          owns_land: 'yes',
          land_size_acres: 2,
          farming_type: 'Food Crops',
          farmer_category: 'individual',
          has_bank_account: 'yes',
        };

    api
      .checkEligibility(answers)
      .then(setEligSummary)
      .catch(() => setEligSummary(null));
  }, [farmer, schemes.length]);

  const recommended = useMemo(() => {
    if (eligSummary?.results.potentially_eligible?.length) {
      const slugs = new Set(
        eligSummary.results.potentially_eligible.slice(0, 6).map((r) => r.slug)
      );
      return schemes.filter((s) => slugs.has(s.slug));
    }
    return schemes.slice(0, 6);
  }, [eligSummary, schemes]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Simple Welcome */}
      <div className="rounded-3xl bg-gradient-to-br from-brand-800 to-brand-950 p-6 text-white shadow-card sm:p-8">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div>
            <h1 className="text-2xl font-extrabold sm:text-3xl">
              {t('welcome')}, {farmer ? farmer.name : t('farmer_friend')}!
            </h1>
            {farmer && (
              <p className="mt-1 text-sm text-brand-200">
                {farmer.district}, {farmer.state} • {farmer.land_size_acres} acres
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/eligibility" className="btn-accent !px-5 !py-3 !text-sm">
              <ClipboardCheck className="h-4 w-4" />
              {t('check_eligibility')}
            </Link>
            <Link
              to="/assistant"
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white hover:bg-white/20"
            >
              <Bot className="h-4 w-4" />
              {t('nav_assistant')}
            </Link>
          </div>
        </div>
      </div>

      {/* 3 Simple Stat Cards */}
      <div className="mt-6 grid grid-cols-3 gap-4">
        <div className="card p-5 text-center sm:text-left">
          <Sprout className="mx-auto h-6 w-6 text-brand-700 sm:mx-0" />
          <p className="mt-2 text-2xl font-extrabold text-brand-950 sm:text-3xl">{schemes.length}</p>
          <p className="text-xs font-semibold text-stone-600 sm:text-sm">{t('total_schemes')}</p>
        </div>

        <div className="card p-5 text-center sm:text-left">
          <CheckCircle2 className="mx-auto h-6 w-6 text-emerald-600 sm:mx-0" />
          <p className="mt-2 text-2xl font-extrabold text-emerald-700 sm:text-3xl">
            {eligSummary ? eligSummary.counts.potentially_eligible : '—'}
          </p>
          <p className="text-xs font-semibold text-stone-600 sm:text-sm">{t('matching_schemes')}</p>
        </div>

        <div className="card p-5 text-center sm:text-left">
          <Bookmark className="mx-auto h-6 w-6 text-blue-600 sm:mx-0" />
          <p className="mt-2 text-2xl font-extrabold text-blue-700 sm:text-3xl">{savedSchemes.length}</p>
          <p className="text-xs font-semibold text-stone-600 sm:text-sm">{t('saved_schemes')}</p>
        </div>
      </div>

      {/* Recommended Schemes */}
      <div className="mt-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-extrabold text-brand-950">{t('recommended_for_you')}</h2>
          <Link to="/schemes" className="text-sm font-bold text-brand-700 hover:underline">
            {t('view_all')} →
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {recommended.map((s) => (
            <Link
              key={s.slug}
              to={`/schemes/${s.slug}`}
              className="card flex items-center gap-4 p-4 transition hover:-translate-y-0.5 hover:border-brand-300"
            >
              <SchemeIcon icon={s.icon} accent={s.accent_color} className="h-11 w-11" />
              <div className="min-w-0 flex-1">
                <h3 className="truncate font-bold text-stone-900">{localizeScheme(s, 'name')}</h3>
                <p className="text-xs font-medium text-brand-700">{localizeCategory(s.category)}</p>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-brand-600" />
            </Link>
          ))}
        </div>
      </div>

      {/* Nearby Services in Locality */}
      <div className="mt-8">
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 className="inline-flex items-center gap-2 text-xl font-extrabold text-brand-950">
            <MapPin className="h-5 w-5 text-brand-700" />
            Nearby Services
          </h2>
          <a
            href="https://locator.csccloud.in/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-xs font-bold text-brand-700 hover:underline"
          >
            CSC Locator <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {NEARBY_SERVICES.map((svc) => (
            <div key={svc.id} className="card overflow-hidden transition hover:-translate-y-0.5 hover:shadow-card">
              <img
                src={svc.image}
                alt={svc.name}
                className="h-36 w-full object-cover"
              />
              <div className="p-4">
                <h3 className="font-extrabold text-stone-900">{svc.name}</h3>
                <p className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-stone-500">
                  <MapPin className="h-3.5 w-3.5 text-brand-700" /> {svc.distance}
                </p>
                <a
                  href={`tel:${svc.phone}`}
                  className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-brand-700 py-2 text-xs font-bold text-white hover:bg-brand-800"
                >
                  <Phone className="h-3.5 w-3.5" /> Call
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Multi-Farmer Bulk Plan Banner */}
      <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-brand-200 bg-brand-50 p-5 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-700 text-white">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-extrabold text-brand-950">
              Checking eligibility for multiple farmers?
            </h3>
            <p className="text-sm text-brand-800">
              Use 1 login ID to check unlimited farmers — <strong>₹799 / month</strong> (includes Voice Assistant).
            </p>
          </div>
        </div>
        <Link to="/agent" className="btn-primary shrink-0 !px-5 !py-2.5 !text-sm">
          Open Bulk Plan
        </Link>
      </div>

      {/* Simple Alerts Strip */}
      {notifications.length > 0 && (
        <div className="card mt-8 p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="inline-flex items-center gap-2 text-base font-extrabold text-brand-950">
              <Bell className="h-5 w-5 text-harvest-600" />
              {t('important_alerts')}
            </h2>
            <Link to="/notifications" className="text-xs font-bold text-brand-700 hover:underline">
              {t('all_alerts')} →
            </Link>
          </div>
          <p className="text-sm font-medium text-stone-700">{notifications[0].title}</p>
        </div>
      )}
    </div>
  );
};
