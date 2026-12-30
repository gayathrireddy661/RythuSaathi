import React, { useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Lock,
  ShieldCheck,
  Smartphone,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { PlanKey } from '../types';

const PAYEE_PHONE = '9014455917';

interface PaymentModalProps {
  open: boolean;
  planKey: PlanKey;
  onClose: () => void;
  onSuccess?: () => void;
}

const PLAN_INFO: Record<
  PlanKey,
  { title: string; price: string; amount: number; period: string }
> = {
  eligibility_49: {
    title: 'Optional Human Assistance',
    price: '₹49',
    amount: 49,
    period: 'per request',
  },
  voice_50: {
    title: 'Voice Assistant Unlock',
    price: '₹50',
    amount: 50,
    period: 'one-time',
  },
  agent_799: {
    title: 'Multi-Farmer Bulk Plan',
    price: '₹799',
    amount: 799,
    period: '/ month',
  },
};

export const PaymentModal: React.FC<PaymentModalProps> = ({
  open,
  planKey,
  onClose,
  onSuccess,
}) => {
  const { unlockPlan } = useApp();
  const [appChoice, setAppChoice] = useState<'PhonePe' | 'Google Pay' | 'Paytm'>('PhonePe');
  const [utrRef, setUtrRef] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [paying, setPaying] = useState(false);
  const [done, setDone] = useState(false);

  if (!open) return null;

  const info = PLAN_INFO[planKey];

  const handleCopy = () => {
    navigator.clipboard?.writeText(PAYEE_PHONE).catch(() => null);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleConfirm = async () => {
    const cleanTxn = utrRef.trim();
    if (!cleanTxn) {
      setError('Please enter your UPI Transaction / UTR ID after sending money.');
      return;
    }
    if (!/^[A-Za-z0-9]{10,24}$/.test(cleanTxn)) {
      setError('Invalid Transaction ID. Enter 10–24 letters/numbers with no spaces.');
      return;
    }

    setError('');
    setPaying(true);
    try {
      await unlockPlan(planKey, `${appChoice} (${PAYEE_PHONE})`, cleanTxn);
      setDone(true);
      setTimeout(() => {
        setDone(false);
        setUtrRef('');
        setError('');
        onClose();
        onSuccess?.();
      }, 1100);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not confirm payment. Please check the Transaction ID.');
    } finally {
      setPaying(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="flex items-center justify-between bg-gradient-to-r from-brand-800 to-brand-700 px-6 py-4 text-white">
          <div className="flex items-center gap-2">
            <Lock className="h-5 w-5 text-brand-200" />
            <h2 className="text-lg font-extrabold">{info.title}</h2>
          </div>
          <button
            onClick={() => {
              setError('');
              onClose();
            }}
            className="rounded-lg p-1 hover:bg-white/15"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6">
          {done ? (
            <div className="py-6 text-center">
              <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
              <h3 className="mt-3 text-xl font-extrabold text-brand-950">Payment Verified!</h3>
              <p className="mt-1 text-xs text-stone-600">
                Transaction ID: <strong>{utrRef.trim()}</strong>
              </p>
              <p className="mt-1 text-sm font-semibold text-emerald-700">Feature unlocked.</p>
            </div>
          ) : (
            <>
              <div className="flex items-baseline justify-between rounded-2xl border border-brand-200 bg-brand-50 px-5 py-3.5">
                <span className="text-sm font-semibold text-brand-800">Amount Payable</span>
                <div className="text-right">
                  <span className="text-3xl font-extrabold text-brand-950">{info.price}</span>
                  <span className="ml-1 text-xs font-semibold text-brand-700">{info.period}</span>
                </div>
              </div>

              {/* Payee Phone Number Card */}
              <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4">
                <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-800">
                  <Smartphone className="h-4 w-4" />
                  1. Send {info.price} via PhonePe / GPay / Paytm
                </p>
                <div className="mt-2 flex items-center justify-between gap-2 rounded-xl bg-white px-4 py-2.5 shadow-sm">
                  <span className="text-xl font-extrabold tracking-wide text-brand-950">
                    {PAYEE_PHONE}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1 rounded-lg bg-brand-100 px-3 py-1.5 text-xs font-bold text-brand-900 hover:bg-brand-200"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>

              {/* Select UPI App */}
              <div className="mt-4 grid grid-cols-3 gap-2">
                {(['PhonePe', 'Google Pay', 'Paytm'] as const).map((app) => (
                  <button
                    key={app}
                    type="button"
                    onClick={() => setAppChoice(app)}
                    className={`rounded-xl border py-2 text-xs font-bold transition ${
                      appChoice === app
                        ? 'border-brand-700 bg-brand-50 text-brand-900'
                        : 'border-stone-200 text-stone-600 hover:bg-cream-50'
                    }`}
                  >
                    {app}
                  </button>
                ))}
              </div>

              {/* Required Transaction / UTR ID */}
              <div className="mt-4">
                <label className="mb-1 block text-xs font-bold text-stone-800">
                  2. Enter UPI Transaction / UTR ID *
                </label>
                <input
                  type="text"
                  value={utrRef}
                  onChange={(e) => {
                    setUtrRef(e.target.value.replace(/\s+/g, ''));
                    if (error) setError('');
                  }}
                  placeholder="e.g., 436512345678 (12 digits)"
                  className={`input-field !py-2.5 !text-sm ${
                    error ? 'border-red-400 focus:border-red-500' : ''
                  }`}
                />
              </div>

              {error && (
                <div className="mt-3 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="button"
                disabled={paying}
                onClick={handleConfirm}
                className="btn-primary mt-5 w-full !py-3.5"
              >
                {paying ? 'Verifying Transaction...' : `Verify & Unlock (${info.price})`}
              </button>

              <p className="mt-3 flex items-start justify-center gap-1.5 text-center text-[11px] text-stone-500">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                <span>
                  Pay to <strong>{PAYEE_PHONE}</strong>. Live automatic bank confirmation requires a Razorpay / PhonePe Business gateway API.
                </span>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
