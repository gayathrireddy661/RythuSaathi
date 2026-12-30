import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bot,
  Lock,
  MessageSquare,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { api } from '../api/client';
import { useApp } from '../context/AppContext';
import { PaymentModal } from './PaymentModal';
import { LANGUAGE_OPTIONS, SPEECH_LANG_MAP } from '../i18n/translations';
import type { Language } from '../types';

const VOICE_FREE_LIMIT = 2;
const VOICE_USES_KEY = 'rythusaathi_voice_free_uses';

export const VoiceAssistant: React.FC = () => {
  const { language, setLanguage, farmer, t, compareSlugs, plans } = useApp();
  const navigate = useNavigate();

  const [open, setOpen] = useState(false);
  const [showPayModal, setShowPayModal] = useState(false);
  const [freeUses, setFreeUses] = useState<number>(() => {
    const raw = Number(localStorage.getItem(VOICE_USES_KEY) || '0');
    return Number.isNaN(raw) ? 0 : raw;
  });
  const [listening, setListening] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [reply, setReply] = useState('');
  const [manualInput, setManualInput] = useState('');
  const [supported, setSupported] = useState(true);

  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSupported(false);
    }
    return () => {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  const stopSpeaking = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  };

  const speakText = (text: string, langOverride?: Language) => {
    if (!('speechSynthesis' in window)) return;
    stopSpeaking();
    const cleaned = text.replace(/\*\*/g, '').replace(/https?:\/\/\S+/g, '').trim();
    const utter = new SpeechSynthesisUtterance(cleaned);
    utter.lang = SPEECH_LANG_MAP[langOverride || language] || 'en-IN';
    utter.rate = 0.95;
    utter.onstart = () => setSpeaking(true);
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utter);
  };

  const tryVoiceCommand = (raw: string): boolean => {
    const q = raw.toLowerCase();

    // Language switching commands
    if (q.includes('telugu') && (q.includes('switch') || q.includes('change') || q.includes('language'))) {
      setLanguage('te');
      const msg = 'భాష తెలుగులోకి మార్చబడింది.';
      setReply(msg);
      speakText(msg, 'te');
      return true;
    }
    if (q.includes('kannada') && (q.includes('switch') || q.includes('change') || q.includes('language'))) {
      setLanguage('kn');
      const msg = 'ಭಾಷೆಯನ್ನು ಕನ್ನಡಕ್ಕೆ ಬದಲಾಯಿಸಲಾಗಿದೆ.';
      setReply(msg);
      speakText(msg, 'kn');
      return true;
    }
    if (q.includes('hindi') && (q.includes('switch') || q.includes('change') || q.includes('language'))) {
      setLanguage('hi');
      const msg = 'भाषा हिन्दी में बदल दी गई है।';
      setReply(msg);
      speakText(msg, 'hi');
      return true;
    }
    if (q.includes('english') && (q.includes('switch') || q.includes('change') || q.includes('language'))) {
      setLanguage('en');
      const msg = 'Language switched to English.';
      setReply(msg);
      speakText(msg, 'en');
      return true;
    }

    // Navigation commands
    const routes: Array<{ keys: string[]; path: string; labelKey: string }> = [
      { keys: ['open eligibility', 'check eligibility', 'అర్హత', 'ಅರ್ಹತೆ', 'पात्रता'], path: '/eligibility', labelKey: 'nav_eligibility' },
      { keys: ['open schemes', 'show schemes', 'list schemes', 'పథకాలు', 'ಯೋಜನೆಗಳು', 'योजनाएं'], path: '/schemes', labelKey: 'nav_schemes' },
      { keys: ['open documents', 'document checklist', 'పత్రాలు', 'ದಾಖಲೆಗಳು', 'दस्तावेज़'], path: '/documents', labelKey: 'nav_documents' },
      { keys: ['open guide', 'application guide', 'మార్గదర్శి', 'ಮಾರ್ಗದರ್ಶಿ', 'गाइड'], path: '/guide', labelKey: 'nav_guide' },
      { keys: ['open dashboard', 'go to dashboard', 'డ్యాష్‌బోర్డ్', 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್', 'डैशबोर्ड'], path: '/dashboard', labelKey: 'nav_dashboard' },
      { keys: ['open profile', 'my profile', 'ప్రొఫైల్', 'ಪ್ರೊಫೈಲ್', 'प्रोफ़ाइल'], path: '/profile', labelKey: 'nav_profile' },
      { keys: ['open alerts', 'notifications', 'సూచనలు', 'ಸೂಚನೆಗಳು', 'सूचनाएं'], path: '/notifications', labelKey: 'nav_notifications' },
    ];

    for (const r of routes) {
      if (r.keys.some((k) => q === k || q.includes(k)) && !q.includes('what') && !q.includes('which') && !q.includes('need')) {
        navigate(r.path);
        const msg = `${t('voice_navigating')} ${t(r.labelKey)}`;
        setReply(msg);
        speakText(msg);
        return true;
      }
    }

    return false;
  };

  const freeLeft = Math.max(0, VOICE_FREE_LIMIT - freeUses);
  const canUseVoice = plans.voiceUnlocked || freeLeft > 0;

  const consumeFreeUse = () => {
    if (plans.voiceUnlocked) return true;
    if (freeUses >= VOICE_FREE_LIMIT) {
      setShowPayModal(true);
      return false;
    }
    const next = freeUses + 1;
    setFreeUses(next);
    localStorage.setItem(VOICE_USES_KEY, String(next));
    return true;
  };

  const handleQuery = async (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    if (!consumeFreeUse()) return;
    setTranscript(clean);
    setManualInput('');
    stopSpeaking();

    if (tryVoiceCommand(clean)) return;

    setThinking(true);
    setReply('');
    try {
      const res = await api.sendChat({
        message: clean,
        language,
        farmer_id: farmer?.id || null,
      });
      setReply(res.reply);
      speakText(res.reply);
    } catch {
      const errMsg = 'Sorry, could not fetch an answer right now. Please try again.';
      setReply(errMsg);
      speakText(errMsg);
    } finally {
      setThinking(false);
    }
  };

  const toggleListening = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSupported(false);
      return;
    }

    if (!canUseVoice) {
      setShowPayModal(true);
      return;
    }

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    stopSpeaking();
    const recognition = new SpeechRecognition();
    recognition.lang = SPEECH_LANG_MAP[language] || 'en-IN';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setListening(true);
    recognition.onresult = (event: any) => {
      const spokenText = event.results?.[0]?.[0]?.transcript || '';
      setListening(false);
      if (spokenText) {
        handleQuery(spokenText);
      }
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);

    recognitionRef.current = recognition;
    recognition.start();
  };

  const currentLangLabel =
    LANGUAGE_OPTIONS.find((l) => l.code === language)?.native || 'English';

  return (
    <>
      {/* Floating Voice Button */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={t('voice_title')}
        title={t('voice_title')}
        className={`fixed right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-brand-600 to-brand-800 text-white shadow-xl ring-4 ring-white transition hover:scale-105 active:scale-95 ${
          compareSlugs.length > 0 ? 'bottom-24' : 'bottom-5'
        }`}
      >
        {open ? <X className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
      </button>

      {/* Voice Assistant Drawer */}
      {open && (
        <div
          className={`fixed right-5 z-50 w-[92vw] max-w-sm overflow-hidden rounded-3xl border border-brand-200 bg-white shadow-2xl ${
            compareSlugs.length > 0 ? 'bottom-40' : 'bottom-22'
          }`}
          style={{ bottom: compareSlugs.length > 0 ? '10.25rem' : '5.25rem' }}
        >
          <div className="flex items-center justify-between bg-gradient-to-r from-brand-800 to-brand-700 px-5 py-4 text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold">{t('voice_title')}</h3>
                <p className="text-[11px] text-brand-100">
                  {t('voice_subtitle')} • {currentLangLabel}
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                stopSpeaking();
                setOpen(false);
              }}
              className="rounded-lg p-1 text-brand-100 hover:bg-white/15 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="p-5">
            {!canUseVoice ? (
              <div className="py-4 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-harvest-100 text-harvest-700">
                  <Lock className="h-8 w-8" />
                </div>
                <h4 className="mt-3 text-lg font-extrabold text-brand-950">
                  Free Tries Used (2/2)
                </h4>
                <p className="mt-1 text-xs text-stone-600">
                  Unlock unlimited Voice Assistant in Telugu, Kannada, Hindi & English.
                </p>
                <div className="mt-4 rounded-xl border border-brand-200 bg-brand-50 px-4 py-2.5 text-sm font-extrabold text-brand-900">
                  ₹50 one-time
                </div>
                <button
                  type="button"
                  onClick={() => setShowPayModal(true)}
                  className="btn-primary mt-4 w-full !py-2.5 !text-sm"
                >
                  Pay ₹50 & Unlock Voice
                </button>
              </div>
            ) : (
              <>
            {!plans.voiceUnlocked && (
              <div className="mb-3 text-center">
                <span className="rounded-full bg-brand-100 px-3 py-1 text-[11px] font-bold text-brand-800">
                  {freeLeft} free {freeLeft === 1 ? 'try' : 'tries'} left • then ₹50
                </span>
              </div>
            )}
            {/* Big Mic Button */}
            <div className="flex flex-col items-center">
              <button
                type="button"
                onClick={toggleListening}
                className={`flex h-20 w-20 items-center justify-center rounded-full shadow-lg transition active:scale-95 ${
                  listening
                    ? 'animate-pulse bg-red-600 text-white ring-8 ring-red-100'
                    : speaking
                    ? 'bg-harvest-500 text-white ring-8 ring-amber-100'
                    : 'bg-brand-700 text-white ring-8 ring-brand-50 hover:bg-brand-800'
                }`}
              >
                {listening ? <MicOff className="h-9 w-9" /> : <Mic className="h-9 w-9" />}
              </button>
              <p className="mt-3 text-sm font-bold text-stone-800">
                {listening
                  ? t('voice_listening')
                  : thinking
                  ? t('voice_thinking')
                  : speaking
                  ? t('voice_speaking')
                  : t('voice_tap_speak')}
              </p>
              {!supported && (
                <p className="mt-1 text-center text-xs text-amber-700">
                  {t('voice_not_supported')}
                </p>
              )}
            </div>

            {/* Transcript */}
            {transcript && (
              <div className="mt-4 rounded-xl bg-brand-50 px-3.5 py-2 text-xs font-semibold text-brand-900">
                “{transcript}”
              </div>
            )}

            {/* Reply */}
            {reply && (
              <div className="mt-3 max-h-40 overflow-y-auto rounded-xl border border-stone-200 bg-cream-50 p-3 text-xs leading-relaxed text-stone-800">
                {reply.replace(/\*\*/g, '')}
                <div className="mt-2.5 flex items-center gap-2 border-t border-stone-200 pt-2">
                  {speaking ? (
                    <button
                      onClick={stopSpeaking}
                      className="inline-flex items-center gap-1 rounded-lg bg-red-100 px-2.5 py-1 text-[11px] font-bold text-red-700"
                    >
                      <Square className="h-3 w-3" /> {t('voice_stop')}
                    </button>
                  ) : (
                    <button
                      onClick={() => speakText(reply)}
                      className="inline-flex items-center gap-1 rounded-lg bg-brand-100 px-2.5 py-1 text-[11px] font-bold text-brand-800"
                    >
                      <RotateCcw className="h-3 w-3" /> {t('voice_replay')}
                    </button>
                  )}
                  <span className="ml-auto inline-flex items-center gap-1 text-[10px] text-stone-500">
                    <Volume2 className="h-3 w-3" /> {currentLangLabel}
                  </span>
                </div>
              </div>
            )}

            {!transcript && !reply && (
              <p className="mt-4 rounded-xl bg-cream-50 p-3 text-center text-[11px] text-stone-600">
                {t('voice_try')}
              </p>
            )}

            {/* Manual fallback input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleQuery(manualInput);
              }}
              className="mt-4 flex items-center gap-2"
            >
              <input
                value={manualInput}
                onChange={(e) => setManualInput(e.target.value)}
                placeholder={t('voice_type_placeholder')}
                className="flex-1 rounded-xl border border-stone-300 px-3 py-2 text-xs focus:border-brand-600 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!manualInput.trim() || thinking}
                className="rounded-xl bg-brand-700 p-2 text-white hover:bg-brand-800 disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>

            <button
              onClick={() => {
                setOpen(false);
                navigate('/assistant');
              }}
              className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl border border-brand-200 bg-brand-50 py-2 text-xs font-bold text-brand-800 hover:bg-brand-100"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              {t('voice_open_chat')}
            </button>
              </>
            )}
          </div>
        </div>
      )}

      <PaymentModal
        open={showPayModal}
        planKey="voice_50"
        onClose={() => setShowPayModal(false)}
      />
    </>
  );
};
