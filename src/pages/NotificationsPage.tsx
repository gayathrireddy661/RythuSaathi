import React, { useMemo, useState } from 'react';
import { Bell, CalendarClock, Info, Megaphone, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const NotificationsPage: React.FC = () => {
  const { notifications, language, localizeNotifType, t } = useApp();
  const [filter, setFilter] = useState('all');

  const filtered = useMemo(
    () => (filter === 'all' ? notifications : notifications.filter((n) => n.type === filter)),
    [notifications, filter]
  );

  const typeMeta: Record<string, { label: string; icon: React.ComponentType<{ className?: string }>; badge: string }> = {
    new_scheme: { label: 'New Scheme', icon: Sparkles, badge: 'bg-emerald-100 text-emerald-800' },
    deadline: { label: 'Deadline Reminder', icon: CalendarClock, badge: 'bg-amber-100 text-amber-800' },
    announcement: { label: 'Announcement', icon: Megaphone, badge: 'bg-blue-100 text-blue-800' },
    reminder: { label: 'Action Reminder', icon: Bell, badge: 'bg-purple-100 text-purple-800' },
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-harvest-100 px-3 py-1 text-xs font-bold text-harvest-700">
          <Bell className="h-4 w-4" />
          {t('alerts_badge')}
        </span>
        <h1 className="mt-2 text-3xl font-extrabold text-brand-950">{t('alerts_title')}</h1>
        <p className="mt-1 text-sm text-stone-600">
          {t('alerts_sub')}
        </p>
      </div>

      <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-blue-700" />
        <span>
          {t('alerts_info')}
        </span>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {[
          { key: 'all', label: t('alerts_all') },
          { key: 'new_scheme', label: t('alerts_new') },
          { key: 'deadline', label: t('alerts_deadlines') },
          { key: 'reminder', label: t('alerts_reminders') },
          { key: 'announcement', label: t('alerts_announcements') },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
              filter === tab.key
                ? 'bg-brand-700 text-white'
                : 'border border-stone-200 bg-white text-stone-700 hover:bg-brand-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="mt-6 space-y-4">
        {filtered.map((n) => {
          const meta = typeMeta[n.type] || typeMeta.announcement;
          const Icon = meta.icon;
          const title = (language !== 'en' && n.localized?.[language]?.title) || n.title;
          const message = (language !== 'en' && n.localized?.[language]?.message) || n.message;

          return (
            <div key={n.id} className="card flex items-start gap-4 p-5 sm:p-6">
              <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${meta.badge}`}>
                <Icon className="h-6 w-6" />
              </div>
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${meta.badge}`}>
                    {localizeNotifType(n.type)}
                  </span>
                  {n.is_demo && (
                    <span className="rounded-full bg-stone-200 px-2.5 py-0.5 text-[10px] font-bold uppercase text-stone-700">
                      {t('sample_demo')}
                    </span>
                  )}
                </div>
                <h2 className="mt-2 text-lg font-extrabold text-stone-900">{title}</h2>
                <p className="mt-1 text-sm leading-relaxed text-stone-600">{message}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
