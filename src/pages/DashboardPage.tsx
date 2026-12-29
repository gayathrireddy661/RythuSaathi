import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  Bookmark,
  Bot,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  ExternalLink,
  Sparkles,
  Sprout,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { api } from '../api/client';
import { useApp } from '../context/AppContext';
import { SchemeIcon } from '../components/SchemeIcon';
import type { EligibilityResponse } from '../types';

export const DashboardPage: React.FC = () => {
  const { farmer, schemes, notifications, savedSchemes, localizeScheme, localizeCategory, localizeFarmingType, localizeNotifType, t } = useApp();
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

  const recentlyAdded = useMemo(
    () => schemes.filter((s) => s.is_recently_added),
    [schemes]
  );

  const categoryChartData = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const s of schemes) {
      counts[s.category] = (counts[s.category] || 0) + 1;
    }
    return Object.entries(counts).map(([name, count]) => ({
      name: name.split(' ')[0],
      fullName: name,
      count,
    }));
  }, [schemes]);

  const barColors = ['#15803d', '#16a34a', '#22c55e', '#d97706', '#0d9488', '#0284c7', '#65a30d', '#4f46e5'];

  const recommended = useMemo(() => {
    if (eligSummary?.results.potentially_eligible?.length) {
      const slugs = new Set(
        eligSummary.results.potentially_eligible.slice(0, 4).map((r) => r.slug)
      );
      return schemes.filter((s) => slugs.has(s.slug));
    }
    return schemes.slice(0, 4);
  }, [eligSummary, schemes]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Welcome Banner */}
      <div className="rounded-3xl bg-gradient-to-br from-brand-800 via-brand-800 to-brand-950 p-6 text-white shadow-card sm:p-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <p className="text-sm font-semibold text-brand-200">
              {farmer ? `${farmer.village ? `${farmer.village}, ` : ''}${farmer.district}, ${farmer.state}` : t('guest_preview')}
            </p>
            <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">
              {t('welcome')}, {farmer ? farmer.name : t('farmer_friend')}!
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-brand-100 sm:text-base">
              {farmer
                ? `${farmer.land_size_acres} acres • ${localizeFarmingType(farmer.farming_type)}`
                : t('dashboard_guest_desc')}
            </p>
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

      {/* Stat Cards */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-stone-600">{t('total_schemes')}</span>
            <Sprout className="h-5 w-5 text-brand-700" />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-brand-950">{schemes.length}</p>
          <p className="mt-1 text-xs text-stone-500">{t('verified_records')}</p>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-stone-600">{t('matching_schemes')}</span>
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-emerald-700">
            {eligSummary ? eligSummary.counts.potentially_eligible : '—'}
          </p>
          <p className="mt-1 text-xs text-stone-500">{t('indicative_matches')}</p>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-stone-600">{t('recently_added')}</span>
            <Sparkles className="h-5 w-5 text-harvest-600" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-harvest-600">{recentlyAdded.length}</p>
          <p className="mt-1 text-xs text-stone-500">{t('updated_guides')}</p>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-stone-600">{t('saved_schemes')}</span>
            <Bookmark className="h-5 w-5 text-blue-600" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-blue-700">{savedSchemes.length}</p>
          <p className="mt-1 text-xs text-stone-500">
            {farmer ? t('synced_db') : t('login_to_sync')}
          </p>
        </div>
      </div>

      {/* Main Grid */}
      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        {/* Recommended Schemes */}
        <div className="space-y-6 lg:col-span-2">
          <div className="card p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-extrabold text-brand-950">{t('recommended_for_you')}</h2>
                <p className="text-xs text-stone-500">{t('disclaimer_short')}</p>
              </div>
              <Link to="/schemes" className="text-sm font-bold text-brand-700 hover:underline">
                {t('view_all')} →
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {recommended.map((s) => (
                <div key={s.slug} className="rounded-2xl border border-stone-200 bg-cream-50/70 p-4 transition hover:border-brand-300">
                  <div className="flex items-start gap-3">
                    <SchemeIcon icon={s.icon} accent={s.accent_color} className="h-10 w-10" />
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate font-bold text-stone-900">{s.short_name}</h3>
                      <p className="text-xs font-medium text-brand-700">{localizeCategory(s.category)}</p>
                    </div>
                  </div>
                  <p className="mt-3 line-clamp-2 text-sm text-stone-600">
                    {localizeScheme(s, 'simple_summary')}
                  </p>
                  <div className="mt-3 flex items-center justify-between">
                    <Link
                      to={`/schemes/${s.slug}`}
                      className="inline-flex items-center gap-1 text-sm font-bold text-brand-700 hover:text-brand-900"
                    >
                      {t('view_details')} <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <a
                      href={s.official_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-stone-500 hover:text-brand-700"
                    >
                      {t('portal_short')} <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Chart */}
          <div className="card p-6">
            <h2 className="text-lg font-extrabold text-brand-950">{t('chart_title')}</h2>
            <p className="mb-4 text-xs text-stone-500">
              {t('chart_sub')}
            </p>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#44403c' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#44403c' }} />
                  <Tooltip
                    formatter={(value: number) => [`${value} scheme(s)`, 'Available']}
                    labelFormatter={(_, payload) => payload?.[0]?.payload?.fullName || ''}
                  />
                  <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                    {categoryChartData.map((_, idx) => (
                      <Cell key={idx} fill={barColors[idx % barColors.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Right Sidebar: Alerts & Recently Added */}
        <div className="space-y-6">
          <div className="card p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="inline-flex items-center gap-2 text-lg font-extrabold text-brand-950">
                <Bell className="h-5 w-5 text-harvest-600" />
                {t('important_alerts')}
              </h2>
              <Link to="/notifications" className="text-xs font-bold text-brand-700 hover:underline">
                {t('all_alerts')}
              </Link>
            </div>
            <div className="space-y-3">
              {notifications.slice(0, 3).map((n) => (
                <div key={n.id} className="rounded-xl border border-amber-100 bg-harvest-50/70 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-harvest-100 px-2 py-0.5 text-[10px] font-bold uppercase text-harvest-700">
                      {n.is_demo ? t('demo_badge') : localizeNotifType(n.type)}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10px] text-stone-500">
                      <Clock className="h-3 w-3" /> {localizeNotifType(n.type)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm font-bold text-stone-900">{n.title}</p>
                  <p className="mt-1 line-clamp-2 text-xs text-stone-600">{n.message}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="card p-6">
            <h2 className="mb-3 inline-flex items-center gap-2 text-lg font-extrabold text-brand-950">
              <Sparkles className="h-5 w-5 text-brand-600" />
              {t('recently_added')}
            </h2>
            <div className="space-y-3">
              {recentlyAdded.map((s) => (
                <Link
                  key={s.slug}
                  to={`/schemes/${s.slug}`}
                  className="flex items-center gap-3 rounded-xl border border-stone-200 p-3 transition hover:border-brand-300 hover:bg-brand-50/40"
                >
                  <SchemeIcon icon={s.icon} accent={s.accent_color} className="h-10 w-10" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-stone-900">{s.short_name}</p>
                    <p className="text-xs text-stone-500">{s.category}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-brand-600" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
