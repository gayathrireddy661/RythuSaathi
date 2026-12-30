import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bot,
  ExternalLink,
  Lock,
  MessageSquare,
  Mic,
  MicOff,
  Send,
  Square,
  Trash2,
  User,
  Volume2,
  X,
} from 'lucide-react';
import { api } from '../api/client';
import { useApp } from '../context/AppContext';
import { PaymentModal } from './PaymentModal';
import { LANGUAGE_OPTIONS, SPEECH_LANG_MAP } from '../i18n/translations';
import type { ChatMessage, Language } from '../types';

const VOICE_FREE_LIMIT = 2;
const VOICE_USES_KEY = 'rythusaathi_voice_free_uses';

export const VoiceAssistant: React.FC = () => {
  const { language, setLanguage, farmer, t, compareSlugs, plans } = useApp();
  const navigate = useNavigate();

  const [open, setOpen] = useState(false);
  const [showPayModal, setShowPayModal] = useState(false);
  const [listening, setListening] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [manualInput, setManualInput] = useState('');
  const [supported, setSupported] = useState(true);
  const [freeUses, setFreeUses] = useState<number>(() => {
    const raw = Number(localStorage.getItem(VOICE_USES_KEY) || '0');
    return Number.isNaN(raw) ? 0 : raw;
  });

  const recognitionRef = useRef<any>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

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

  // Load full chat conversation whenever opened or farmer/language changes
  useEffect(() => {
    if (!open) return;
    api
      .getChatHistory(farmer?.id || null)
      .then((res) => {
        if (res.messages.length > 0) {
          setMessages(res.messages);
        } else {
          setMessages([
            {
              role: 'assistant',
              message: t('assistant_welcome'),
              sources: [{ title: 'myScheme Official Portal', url: 'https://www.myscheme.gov.in/' }],
            },
          ]);
        }
      })
      .catch(() => {
        setMessages((prev) =>
          prev.length ? prev : [{ role: 'assistant', message: t('assistant_welcome') }]
        );
      });
  }, [open, farmer?.id, language, t]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, thinking, open]);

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

  const tryVoiceCommand = (raw: string): boolean => {
    const q = raw.toLowerCase();

    if (q.includes('telugu') && (q.includes('switch') || q.includes('change') || q.includes('language'))) {
      setLanguage('te');
      const msg = 'భాష తెలుగులోకి మార్చబడింది.';
      setMessages((prev) => [...prev, { role: 'user', message: raw }, { role: 'assistant', message: msg }]);
      speakText(msg, 'te');
      return true;
    }
    if (q.includes('kannada') && (q.includes('switch') || q.includes('change') || q.includes('language'))) {
      setLanguage('kn');
      const msg = 'ಭಾಷೆಯನ್ನು ಕನ್ನಡಕ್ಕೆ ಬದಲಾಯಿಸಲಾಗಿದೆ.';
      setMessages((prev) => [...prev, { role: 'user', message: raw }, { role: 'assistant', message: msg }]);
      speakText(msg, 'kn');
      return true;
    }
    if (q.includes('hindi') && (q.includes('switch') || q.includes('change') || q.includes('language'))) {
      setLanguage('hi');
      const msg = 'भाषा हिन्दी में बदल दी गई है।';
      setMessages((prev) => [...prev, { role: 'user', message: raw }, { role: 'assistant', message: msg }]);
      speakText(msg, 'hi');
      return true;
    }
    if (q.includes('english') && (q.includes('switch') || q.includes('change') || q.includes('language'))) {
      setLanguage('en');
      const msg = 'Language switched to English.';
      setMessages((prev) => [...prev, { role: 'user', message: raw }, { role: 'assistant', message: msg }]);
      speakText(msg, 'en');
      return true;
    }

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
        setMessages((prev) => [...prev, { role: 'user', message: raw }, { role: 'assistant', message: msg }]);
        speakText(msg);
        return true;
      }
    }

    return false;
  };

  const handleQuery = async (text: string) => {
    const clean = text.trim();
    if (!clean || thinking) return;
    if (!consumeFreeUse()) return;

    setManualInput('');
    stopSpeaking();

    if (tryVoiceCommand(clean)) return;

    setMessages((prev) => [...prev, { role: 'user', message: clean }]);
    setThinking(true);
    try {
      const res = await api.sendChat({
        message: clean,
        language,
        farmer_id: farmer?.id || null,
      });
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', message: res.reply, sources: res.sources, provider: res.provider },
      ]);
      speakText(res.reply);
    } catch {
      const errMsg = 'Sorry, could not fetch an answer right now. Please try again.';
      setMessages((prev) => [...prev, { role: 'assistant', message: errMsg }]);
      speakText(errMsg);
    } finally {
      setThinking(false);
    }
  };

  const handleClear = async () => {
    stopSpeaking();
    await api.clearChatHistory(farmer?.id || null).catch(() => null);
    setMessages([{ role: 'assistant', message: t('assistant_welcome') }]);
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

  const renderMessage = (text: string) =>
    text.split('\n').map((line, i) => {
      const parts = line.split(/(\*\*[^*]+\*\*)/g);
      return (
        <p key={i} className={line.trim() === '' ? 'h-1.5' : 'leading-relaxed'}>
          {parts.map((part, j) =>
            part.startsWith('**') && part.endsWith('**') ? (
              <strong key={j}>{part.slice(2, -2)}</strong>
            ) : (
              <React.Fragment key={j}>{part}</React.Fragment>
            )
          )}
        </p>
      );
    });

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

      {/* Full Conversational Voice Assistant Drawer */}
      {open && (
        <div
          className="fixed right-4 z-50 flex w-[94vw] max-w-md flex-col overflow-hidden rounded-3xl border border-brand-200 bg-white shadow-2xl"
          style={{
            bottom: compareSlugs.length > 0 ? '10.25rem' : '5.25rem',
            height: 'min(74vh, 560px)',
          }}
        >
          {/* Header */}
          <div className="flex items-center justify-between bg-gradient-to-r from-brand-800 to-brand-700 px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold">{t('voice_title')}</h3>
                <p className="text-[11px] text-brand-100">
                  {currentLangLabel}
                  {!plans.voiceUnlocked && canUseVoice ? ` • ${freeLeft} free left` : ''}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              {speaking && (
                <button
                  onClick={stopSpeaking}
                  title={t('voice_stop')}
                  className="rounded-lg bg-red-500/80 p-1.5 text-white hover:bg-red-500"
                >
                  <Square className="h-3.5 w-3.5" />
                </button>
              )}
              <button
                onClick={handleClear}
                title={t('assistant_clear')}
                className="rounded-lg p-1.5 text-brand-100 hover:bg-white/15 hover:text-white"
              >
                <Trash2 className="h-4 w-4" />
              </button>
              <button
                onClick={() => {
                  stopSpeaking();
                  setOpen(false);
                }}
                className="rounded-lg p-1.5 text-brand-100 hover:bg-white/15 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {!canUseVoice ? (
            <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-harvest-100 text-harvest-700">
                <Lock className="h-8 w-8" />
              </div>
              <h4 className="mt-3 text-lg font-extrabold text-brand-950">
                Free Tries Used (2/2)
              </h4>
              <p className="mt-1 text-xs text-stone-600">
                Unlock unlimited voice chat in Telugu, Kannada, Hindi & English.
              </p>
              <div className="mt-4 rounded-xl border border-brand-200 bg-brand-50 px-5 py-2 text-sm font-extrabold text-brand-900">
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
              {/* Full Scrollable Chat Thread */}
              <div className="flex-1 space-y-3 overflow-y-auto bg-cream-50/70 p-3.5">
                {messages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex items-start gap-2 ${
                      msg.role === 'user' ? 'flex-row-reverse' : ''
                    }`}
                  >
                    <div
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                        msg.role === 'user'
                          ? 'bg-harvest-500 text-white'
                          : 'bg-brand-700 text-white'
                      }`}
                    >
                      {msg.role === 'user' ? (
                        <User className="h-4 w-4" />
                      ) : (
                        <Bot className="h-4 w-4" />
                      )}
                    </div>

                    <div
                      className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs shadow-sm ${
                        msg.role === 'user'
                          ? 'bg-brand-700 text-white'
                          : 'border border-stone-200 bg-white text-stone-800'
                      }`}
                    >
                      <div className="space-y-0.5">{renderMessage(msg.message)}</div>

                      {msg.role === 'assistant' && (
                        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-1.5">
                          <div className="flex flex-wrap gap-1.5">
                            {msg.sources?.map((src, sIdx) => (
                              <a
                                key={sIdx}
                                href={src.url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-0.5 rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-semibold text-brand-800 hover:bg-brand-100"
                              >
                                {src.title}
                                <ExternalLink className="h-2.5 w-2.5" />
                              </a>
                            ))}
                          </div>
                          <button
                            type="button"
                            onClick={() => speakText(msg.message)}
                            className="inline-flex items-center gap-1 text-[10px] font-bold text-brand-700 hover:text-brand-900"
                          >
                            <Volume2 className="h-3 w-3" /> {t('listen')}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                {thinking && (
                  <div className="flex items-center gap-2">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-700 text-white">
                      <Bot className="h-4 w-4" />
                    </div>
                    <div className="rounded-2xl border border-stone-200 bg-white px-3.5 py-2 text-xs text-stone-500">
                      {t('voice_thinking')}
                    </div>
                  </div>
                )}

                {listening && (
                  <div className="text-center text-xs font-bold text-red-600 animate-pulse">
                    {t('voice_listening')}
                  </div>
                )}

                <div ref={bottomRef} />
              </div>

              {/* Footer Controls: Mic + Input + Full Page Link */}
              <div className="border-t border-stone-200 bg-white p-3">
                {!supported && (
                  <p className="mb-2 text-center text-[10px] text-amber-700">
                    {t('voice_not_supported')}
                  </p>
                )}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleQuery(manualInput);
                  }}
                  className="flex items-center gap-2"
                >
                  <button
                    type="button"
                    onClick={toggleListening}
                    title={t('voice_tap_speak')}
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl shadow transition active:scale-95 ${
                      listening
                        ? 'animate-pulse bg-red-600 text-white'
                        : speaking
                        ? 'bg-harvest-500 text-white'
                        : 'bg-brand-700 text-white hover:bg-brand-800'
                    }`}
                  >
                    {listening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
                  </button>
                  <input
                    value={manualInput}
                    onChange={(e) => setManualInput(e.target.value)}
                    placeholder={t('voice_type_placeholder')}
                    className="flex-1 rounded-xl border border-stone-300 px-3 py-2 text-xs focus:border-brand-600 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={!manualInput.trim() || thinking}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-700 text-white hover:bg-brand-800 disabled:opacity-50"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </form>

                <button
                  onClick={() => {
                    setOpen(false);
                    navigate('/assistant');
                  }}
                  className="mt-2 flex w-full items-center justify-center gap-1.5 text-[11px] font-bold text-brand-700 hover:underline"
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                  {t('voice_open_chat')}
                </button>
              </div>
            </>
          )}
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
