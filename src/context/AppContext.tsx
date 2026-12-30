import React, { useCallback, useContext, useEffect, useState, createContext } from 'react';
import { api } from '../api/client';
import { translations } from '../i18n/translations';
import {
  CATEGORY_LABELS,
  DOC_LABELS,
  FARMING_TYPE_LABELS,
  GENERIC_STEP_DESCS,
  GENERIC_STEP_TITLES,
  NOTIF_TYPE_LABELS,
} from '../i18n/schemeContent';
import type {
  ApplicationStep,
  Farmer,
  Language,
  NotificationItem,
  PlanKey,
  PlanStatus,
  RequiredDocument,
  SavedScheme,
  Scheme,
  UploadedDocument,
} from '../types';

interface AppContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  localizeScheme: (scheme: Scheme, field: 'name' | 'simple_summary' | 'benefits' | 'description') => string;
  localizeCategory: (category: string) => string;
  localizeFarmingType: (ft: string) => string;
  localizeDoc: (doc: RequiredDocument) => { name: string; desc: string };
  localizeStep: (step: ApplicationStep) => { title: string; desc: string };
  localizeNotifType: (type: string) => string;
  farmer: Farmer | null;
  setFarmer: (f: Farmer | null) => void;
  logout: () => void;
  schemes: Scheme[];
  notifications: NotificationItem[];
  savedSchemes: SavedScheme[];
  refreshSavedSchemes: (farmerId?: number) => Promise<void>;
  toggleSaveScheme: (scheme: Scheme) => Promise<void>;
  isSchemeSaved: (schemeId: number) => boolean;
  updateChecklist: (schemeId: number, checklist: Record<string, boolean>) => Promise<void>;
  getLocalChecklist: (schemeId: number) => Record<string, boolean>;
  compareSlugs: string[];
  toggleCompare: (slug: string) => void;
  clearCompare: () => void;
  aiConfigured: boolean;
  loadingSchemes: boolean;
  plans: PlanStatus;
  refreshPlans: (farmerId?: number | null) => Promise<void>;
  unlockPlan: (planKey: PlanKey, paymentMethod: string, transactionId: string) => Promise<PlanStatus>;
  uploadedDocs: UploadedDocument[];
  refreshUploadedDocs: (farmerId?: number | null) => Promise<void>;
  uploadDocPhoto: (doc: { doc_key: string; file_name: string; mime_type: string; image_data: string }) => Promise<void>;
  deleteDocPhoto: (docKey: string) => Promise<void>;
  isDocUploaded: (docKey: string) => UploadedDocument | undefined;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const STORAGE_FARMER = 'rythusaathi_farmer';
const STORAGE_LANG = 'rythusaathi_lang';
const STORAGE_SCHEMES_CACHE = 'rythusaathi_schemes_cache';
const STORAGE_CHECKLIST_PREFIX = 'rythusaathi_checklist_';

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem(STORAGE_LANG) as Language | null;
    return saved && ['en', 'te', 'kn', 'hi'].includes(saved) ? saved : 'en';
  });

  const [farmer, setFarmerState] = useState<Farmer | null>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_FARMER);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const [schemes, setSchemes] = useState<Scheme[]>(() => {
    try {
      const cached = localStorage.getItem(STORAGE_SCHEMES_CACHE);
      return cached ? JSON.parse(cached) : [];
    } catch {
      return [];
    }
  });

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [savedSchemes, setSavedSchemes] = useState<SavedScheme[]>([]);
  const [compareSlugs, setCompareSlugs] = useState<string[]>([]);
  const [aiConfigured, setAiConfigured] = useState(false);
  const [loadingSchemes, setLoadingSchemes] = useState(true);
  const [plans, setPlans] = useState<PlanStatus>({
    eligibilityUnlocked: false,
    voiceUnlocked: false,
    agentUnlocked: false,
    records: [],
  });

  const refreshPlans = useCallback(
    async (farmerId?: number | null) => {
      try {
        const res = await api.getPaymentStatus(farmerId !== undefined ? farmerId : farmer?.id || null);
        setPlans(res);
      } catch (err) {
        console.warn('Could not load plan status:', err);
      }
    },
    [farmer?.id]
  );

  useEffect(() => {
    refreshPlans(farmer?.id || null);
  }, [farmer?.id, refreshPlans]);

  const [uploadedDocs, setUploadedDocs] = useState<UploadedDocument[]>([]);

  const refreshUploadedDocs = useCallback(
    async (farmerId?: number | null) => {
      const id = farmerId !== undefined ? farmerId : farmer?.id;
      if (!id) {
        try {
          const cached = localStorage.getItem('rythusaathi_guest_docs');
          setUploadedDocs(cached ? JSON.parse(cached) : []);
        } catch {
          setUploadedDocs([]);
        }
        return;
      }
      try {
        const res = await api.getUploadedDocuments(id);
        setUploadedDocs(res.documents);
      } catch (err) {
        console.warn('Could not load uploaded documents:', err);
      }
    },
    [farmer?.id]
  );

  useEffect(() => {
    refreshUploadedDocs(farmer?.id || null);
  }, [farmer?.id, refreshUploadedDocs]);

  const uploadDocPhoto = useCallback(
    async (doc: { doc_key: string; file_name: string; mime_type: string; image_data: string }) => {
      if (farmer?.id) {
        await api.uploadDocument(farmer.id, doc);
        await refreshUploadedDocs(farmer.id);
      } else {
        setUploadedDocs((prev) => {
          const next = [...prev.filter((d) => d.doc_key !== doc.doc_key), doc];
          try {
            localStorage.setItem('rythusaathi_guest_docs', JSON.stringify(next));
          } catch {
            // ignore storage quota errors
          }
          return next;
        });
      }
    },
    [farmer?.id, refreshUploadedDocs]
  );

  const deleteDocPhoto = useCallback(
    async (docKey: string) => {
      if (farmer?.id) {
        await api.deleteDocument(farmer.id, docKey);
        await refreshUploadedDocs(farmer.id);
      } else {
        setUploadedDocs((prev) => {
          const next = prev.filter((d) => d.doc_key !== docKey);
          localStorage.setItem('rythusaathi_guest_docs', JSON.stringify(next));
          return next;
        });
      }
    },
    [farmer?.id, refreshUploadedDocs]
  );

  const isDocUploaded = useCallback(
    (docKey: string) => uploadedDocs.find((d) => d.doc_key === docKey),
    [uploadedDocs]
  );

  const unlockPlan = useCallback(
    async (planKey: PlanKey, paymentMethod = 'UPI', transactionId = '') => {
      const res = await api.checkoutPlan({
        plan_key: planKey,
        farmer_id: farmer?.id || null,
        payment_method: paymentMethod,
        transaction_id: transactionId,
      });
      setPlans({
        eligibilityUnlocked: res.eligibilityUnlocked,
        voiceUnlocked: res.voiceUnlocked,
        agentUnlocked: res.agentUnlocked,
        records: res.records,
      });
      return res;
    },
    [farmer?.id]
  );

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem(STORAGE_LANG, lang);
    document.documentElement.lang = lang;
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const setFarmer = useCallback(
    (f: Farmer | null) => {
      setFarmerState(f);
      if (f) {
        localStorage.setItem(STORAGE_FARMER, JSON.stringify(f));
        if (f.preferred_language && ['en', 'te', 'kn', 'hi'].includes(f.preferred_language)) {
          setLanguage(f.preferred_language);
        }
      } else {
        localStorage.removeItem(STORAGE_FARMER);
        setSavedSchemes([]);
      }
    },
    [setLanguage]
  );

  const logout = useCallback(() => {
    setFarmer(null);
  }, [setFarmer]);

  const t = useCallback(
    (key: string) => translations[language]?.[key] || translations.en[key] || key,
    [language]
  );

  const localizeScheme = useCallback(
    (scheme: Scheme, field: 'name' | 'simple_summary' | 'benefits' | 'description') => {
      if (language !== 'en' && scheme.localized?.[language]?.[field]) {
        return scheme.localized[language][field]!;
      }
      return scheme[field];
    },
    [language]
  );

  const localizeCategory = useCallback(
    (category: string) => CATEGORY_LABELS[category]?.[language] || category,
    [language]
  );

  const localizeFarmingType = useCallback(
    (ft: string) => FARMING_TYPE_LABELS[ft]?.[language] || ft,
    [language]
  );

  const localizeDoc = useCallback(
    (doc: RequiredDocument) => {
      const fromMap = DOC_LABELS[doc.doc_key]?.[language];
      if (language !== 'en' && fromMap) {
        return fromMap;
      }
      return {
        name: doc.doc_name,
        desc: doc.description,
      };
    },
    [language]
  );

  const localizeStep = useCallback(
    (step: ApplicationStep) => {
      if (language === 'en') {
        return { title: step.title, desc: step.description };
      }
      return {
        title: GENERIC_STEP_TITLES[step.step_number]?.[language] || step.title,
        desc: GENERIC_STEP_DESCS[step.step_number]?.[language] || step.description,
      };
    },
    [language]
  );

  const localizeNotifType = useCallback(
    (type: string) => NOTIF_TYPE_LABELS[type]?.[language] || type,
    [language]
  );

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [schemeRes, notifRes, healthRes] = await Promise.all([
          api.getSchemes(),
          api.getNotifications(),
          api.health().catch(() => ({ ok: false, aiConfigured: false })),
        ]);
        if (!active) return;
        setSchemes(schemeRes.schemes);
        localStorage.setItem(STORAGE_SCHEMES_CACHE, JSON.stringify(schemeRes.schemes));
        setNotifications(notifRes.notifications);
        setAiConfigured(healthRes.aiConfigured);
      } catch (err) {
        console.warn('Could not fetch live data, using cached schemes if available:', err);
      } finally {
        if (active) setLoadingSchemes(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const refreshSavedSchemes = useCallback(
    async (farmerId?: number) => {
      const id = farmerId ?? farmer?.id;
      if (!id) {
        setSavedSchemes([]);
        return;
      }
      try {
        const res = await api.getSavedSchemes(id);
        setSavedSchemes(res.saved);
      } catch (err) {
        console.warn('Could not refresh saved schemes:', err);
      }
    },
    [farmer?.id]
  );

  useEffect(() => {
    if (farmer?.id) {
      refreshSavedSchemes(farmer.id);
    }
  }, [farmer?.id, refreshSavedSchemes]);

  const isSchemeSaved = useCallback(
    (schemeId: number) => savedSchemes.some((s) => s.scheme_id === schemeId),
    [savedSchemes]
  );

  const getLocalChecklist = useCallback(
    (schemeId: number): Record<string, boolean> => {
      const commonDefaults = farmer?.common_docs || {};
      const found = savedSchemes.find((s) => s.scheme_id === schemeId);
      if (found?.checklist) {
        return { ...commonDefaults, ...found.checklist };
      }
      try {
        const raw = localStorage.getItem(`${STORAGE_CHECKLIST_PREFIX}${schemeId}`);
        return raw ? { ...commonDefaults, ...JSON.parse(raw) } : { ...commonDefaults };
      } catch {
        return { ...commonDefaults };
      }
    },
    [savedSchemes, farmer?.common_docs]
  );

  const toggleSaveScheme = useCallback(
    async (scheme: Scheme) => {
      if (!farmer) {
        const key = `${STORAGE_CHECKLIST_PREFIX}guest_saved`;
        const current: number[] = JSON.parse(localStorage.getItem(key) || '[]');
        const next = current.includes(scheme.id)
          ? current.filter((id) => id !== scheme.id)
          : [...current, scheme.id];
        localStorage.setItem(key, JSON.stringify(next));
        return;
      }
      if (isSchemeSaved(scheme.id)) {
        await api.removeSavedScheme(farmer.id, scheme.id);
      } else {
        await api.saveScheme(farmer.id, {
          scheme_id: scheme.id,
          status: 'saved',
          checklist: getLocalChecklist(scheme.id),
        });
      }
      await refreshSavedSchemes(farmer.id);
    },
    [farmer, isSchemeSaved, getLocalChecklist, refreshSavedSchemes]
  );

  const updateChecklist = useCallback(
    async (schemeId: number, checklist: Record<string, boolean>) => {
      localStorage.setItem(`${STORAGE_CHECKLIST_PREFIX}${schemeId}`, JSON.stringify(checklist));
      if (farmer) {
        const existing = savedSchemes.find((s) => s.scheme_id === schemeId);
        await api.saveScheme(farmer.id, {
          scheme_id: schemeId,
          status: existing?.status || 'in_progress',
          checklist,
          notes: existing?.notes || '',
        });
        await refreshSavedSchemes(farmer.id);
      }
    },
    [farmer, savedSchemes, refreshSavedSchemes]
  );

  const toggleCompare = useCallback((slug: string) => {
    setCompareSlugs((prev) => {
      if (prev.includes(slug)) return prev.filter((s) => s !== slug);
      if (prev.length >= 3) return [...prev.slice(1), slug];
      return [...prev, slug];
    });
  }, []);

  const clearCompare = useCallback(() => setCompareSlugs([]), []);

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        t,
        localizeScheme,
        localizeCategory,
        localizeFarmingType,
        localizeDoc,
        localizeStep,
        localizeNotifType,
        farmer,
        setFarmer,
        logout,
        schemes,
        notifications,
        savedSchemes,
        refreshSavedSchemes,
        toggleSaveScheme,
        isSchemeSaved,
        updateChecklist,
        getLocalChecklist,
        compareSlugs,
        toggleCompare,
        clearCompare,
        aiConfigured,
        loadingSchemes,
        plans,
        refreshPlans,
        unlockPlan,
        uploadedDocs,
        refreshUploadedDocs,
        uploadDocPhoto,
        deleteDocPhoto,
        isDocUploaded,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
