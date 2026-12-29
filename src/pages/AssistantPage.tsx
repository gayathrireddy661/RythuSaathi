import React, { useEffect, useRef, useState } from 'react';
import {
  Bot,
  ExternalLink,
  Mic,
  MicOff,
  Send,
  Sparkles,
  Trash2,
  User,
  Volume2,
} from 'lucide-react';
import { api } from '../api/client';
import { useApp } from '../context/AppContext';
import type { ChatMessage } from '../types';

const QUICK_PROMPTS_BY_LANG: Record<string, string[]> = {
  en: [
    'What is PM-KISAN?',
    'Which documents do I need for crop insurance?',
    'How can I apply for a Kisan Credit Card?',
    'What government schemes are available in Telangana?',
    'Explain PM-KUSUM solar pumps',
    'What does DBT mean?',
  ],
  te: [
    'PM-KISAN అంటే ఏమిటి?',
    'పంట బీమాకు ఏ పత్రాలు కావాలి?',
    'కిసాన్ క్రెడిట్ కార్డ్ కోసం ఎలా దరఖాస్తు చేయాలి?',
    'తెలంగాణలో ఏ పథకాలు అందుబాటులో ఉన్నాయి?',
    'PM-KUSUM సౌర పంపుల గురించి చెప్పండి',
    'DBT అంటే ఏమిటి?',
  ],
  kn: [
    'PM-KISAN ಎಂದರೇನು?',
    'ಬೆಳೆ ವಿಮೆಗೆ ಯಾವ ದಾಖಲೆಗಳು ಬೇಕು?',
    'ಕಿಸಾನ್ ಕ್ರೆಡಿಟ್ ಕಾರ್ಡ್‌ಗೆ ಅರ್ಜಿ ಸಲ್ಲಿಸುವುದು ಹೇಗೆ?',
    'ಕರ್ನಾಟಕದಲ್ಲಿ ಯಾವ ಯೋಜನೆಗಳು ಲಭ್ಯವಿವೆ?',
    'PM-KUSUM ಸೌರ ಪಂಪ್‌ಗಳ ಬಗ್ಗೆ ವಿವರಿಸಿ',
    'DBT ಎಂದರೇನು?',
  ],
  hi: [
    'PM-KISAN क्या है?',
    'फसल बीमा के लिए कौन से दस्तावेज़ चाहिए?',
    'किसान क्रेडिट कार्ड के लिए आवेदन कैसे करें?',
    'तेलंगाना में कौन सी योजनाएं उपलब्ध हैं?',
    'PM-KUSUM सोलर पंप के बारे में बताएं',
    'DBT का मतलब क्या है?',
  ],
};

export const AssistantPage: React.FC = () => {
  const { farmer, language, aiConfigured, t } = useApp();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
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
      .catch(() => null);
  }, [farmer?.id, language, t]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async (textOverride?: string) => {
    const content = (textOverride ?? input).trim();
    if (!content || loading) return;

    setInput('');
    setMessages((prev) => [...prev, { role: 'user', message: content }]);
    setLoading(true);
    try {
      const res = await api.sendChat({
        message: content,
        language,
        farmer_id: farmer?.id || null,
      });
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          message: res.reply,
          sources: res.sources,
          provider: res.provider,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          message: 'Sorry, I could not reach the server right now. Please try again in a moment.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = async () => {
    await api.clearChatHistory(farmer?.id || null).catch(() => null);
    setMessages([
      {
        role: 'assistant',
        message: 'Chat cleared! How can I help you with government schemes today?',
      },
    ]);
  };

  const speakMessage = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text.replace(/\*\*/g, ''));
    const langMap: Record<string, string> = { en: 'en-IN', te: 'te-IN', kn: 'kn-IN', hi: 'hi-IN' };
    utter.lang = langMap[language] || 'en-IN';
    window.speechSynthesis.speak(utter);
  };

  const toggleVoiceInput = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Voice input is not supported in this browser. Please try Chrome or Edge.');
      return;
    }

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    const langMap: Record<string, string> = { en: 'en-IN', te: 'te-IN', kn: 'kn-IN', hi: 'hi-IN' };
    recognition.lang = langMap[language] || 'en-IN';
    recognition.interimResults = false;
    recognition.onresult = (event: any) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      if (transcript) {
        setInput(transcript);
      }
      setListening(false);
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;
    setListening(true);
    recognition.start();
  };

  const renderFormatted = (text: string) => {
    return text.split('\n').map((line, i) => {
      const parts = line.split(/(\*\*[^*]+\*\*)/g);
      return (
        <p key={i} className={line.trim() === '' ? 'h-2' : 'leading-relaxed'}>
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
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-100 px-3 py-1 text-xs font-bold text-brand-800">
            <Sparkles className="h-3.5 w-3.5" />
            {aiConfigured ? t('assistant_mode_ai') : t('assistant_mode_fallback')}
          </span>
          <h1 className="mt-2 text-3xl font-extrabold text-brand-950">{t('assistant_title')}</h1>
          <p className="text-sm text-stone-600">
            {t('assistant_sub')}
          </p>
        </div>
        <button onClick={handleClear} className="btn-secondary !px-4 !py-2 !text-sm">
          <Trash2 className="h-4 w-4" />
          {t('assistant_clear')}
        </button>
      </div>

      {/* Quick Prompts */}
      <div className="mt-4 flex flex-wrap gap-2">
        {(QUICK_PROMPTS_BY_LANG[language] || QUICK_PROMPTS_BY_LANG.en).map((q) => (
          <button
            key={q}
            onClick={() => sendMessage(q)}
            className="rounded-full border border-brand-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-brand-800 transition hover:bg-brand-50"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Chat Container */}
      <div className="card mt-5 flex h-[540px] flex-col overflow-hidden">
        <div className="flex-1 space-y-4 overflow-y-auto bg-cream-50/60 p-4 sm:p-6">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex items-start gap-3 ${
                msg.role === 'user' ? 'flex-row-reverse' : ''
              }`}
            >
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                  msg.role === 'user'
                    ? 'bg-harvest-500 text-white'
                    : 'bg-brand-700 text-white'
                }`}
              >
                {msg.role === 'user' ? <User className="h-5 w-5" /> : <Bot className="h-5 w-5" />}
              </div>

              <div
                className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm shadow-sm ${
                  msg.role === 'user'
                    ? 'bg-brand-700 text-white'
                    : 'border border-stone-200 bg-white text-stone-800'
                }`}
              >
                <div className="space-y-1">{renderFormatted(msg.message)}</div>

                {msg.role === 'assistant' && (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-2">
                    <div className="flex flex-wrap gap-2">
                      {msg.sources?.map((src, sIdx) => (
                        <a
                          key={sIdx}
                          href={src.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-semibold text-brand-800 hover:bg-brand-100"
                        >
                          {src.title}
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ))}
                    </div>
                    <button
                      onClick={() => speakMessage(msg.message)}
                      title={t('read_aloud')}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-stone-500 hover:text-brand-700"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      {t('listen')}
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-700 text-white">
                <Bot className="h-5 w-5" />
              </div>
              <div className="rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-500">
                {t('assistant_thinking')}
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="flex items-center gap-2 border-t border-stone-200 bg-white p-3 sm:p-4"
        >
          <button
            type="button"
            onClick={toggleVoiceInput}
            title="Ask using voice"
            className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border transition ${
              listening
                ? 'border-red-400 bg-red-50 text-red-600 animate-pulse'
                : 'border-stone-200 bg-cream-50 text-brand-800 hover:bg-brand-50'
            }`}
          >
            {listening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
          </button>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t('assistant_placeholder')}
            className="input-field flex-1"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="btn-primary !h-12 !px-5"
          >
            <Send className="h-5 w-5" />
          </button>
        </form>
      </div>
    </div>
  );
};
