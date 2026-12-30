import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Camera,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  LogIn,
  ShieldAlert,
  Sprout,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { api } from '../api/client';
import { useApp } from '../context/AppContext';
import { FARMING_TYPES, INDIAN_STATES } from '../data/constants';
import { LANGUAGE_OPTIONS } from '../i18n/translations';
import { processDocumentPhoto } from '../utils/imageCheck';
import type { Language, UploadedDocument } from '../types';

const COMMON_DOC_OPTIONS = [
  { key: 'aadhaar', label: 'Aadhaar Card' },
  { key: 'bank_passbook', label: 'Bank Passbook' },
  { key: 'land_records', label: 'Land Records' },
  { key: 'photo', label: 'Passport Photo' },
];

export const AuthPage: React.FC = () => {
  const { setFarmer, t, language, localizeFarmingType } = useApp();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Show/hide password toggles
  const [showLoginPw, setShowLoginPw] = useState(false);
  const [showRegPw, setShowRegPw] = useState(false);
  const [showForgotPw, setShowForgotPw] = useState(false);

  // Login state
  const [loginMobile, setLoginMobile] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Forgot password WITH OTP state
  const [forgotMobile, setForgotMobile] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [demoOtp, setDemoOtp] = useState('');
  const [forgotOtp, setForgotOtp] = useState('');
  const [forgotNewPassword, setForgotNewPassword] = useState('');

  // Register state + uploaded clear photos
  const [uploadedDocs, setUploadedDocs] = useState<Record<string, UploadedDocument>>({});
  const [photoError, setPhotoError] = useState('');

  const [form, setForm] = useState({
    name: '',
    mobile: '',
    password: '',
    state: 'Telangana',
    district: '',
    village: '',
    land_size_acres: '2',
    farming_type: 'Food Crops',
    farmer_category: 'individual',
    owns_land: 'yes',
    has_bank_account: 'yes',
    preferred_language: language as Language,
  });

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);
    try {
      const { farmer } = await api.login(loginMobile, loginPassword || undefined);
      setFarmer(farmer);
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async () => {
    setError('');
    setSuccessMsg('');
    setLoading(true);
    try {
      const res = await api.sendOtp(forgotMobile);
      setOtpSent(true);
      setDemoOtp(res.demo_otp || '');
      setSuccessMsg(res.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);
    try {
      const res = await api.resetPassword(forgotMobile, forgotOtp, forgotNewPassword);
      setSuccessMsg(res.message);
      setLoginMobile(forgotMobile);
      setLoginPassword('');
      setForgotOtp('');
      setForgotNewPassword('');
      setOtpSent(false);
      setDemoOtp('');
      setMode('login');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid OTP or password.');
    } finally {
      setLoading(false);
    }
  };

  const handleDocFileChange = async (docKey: string, file?: File | null) => {
    if (!file) return;
    setPhotoError('');
    try {
      const processed = await processDocumentPhoto(file, docKey);
      setUploadedDocs((prev) => ({
        ...prev,
        [docKey]: {
          doc_key: docKey,
          file_name: processed.file_name,
          mime_type: processed.mime_type,
          image_data: processed.image_data,
        },
      }));
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : 'Could not load photo.');
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);
    try {
      const docsList = Object.values(uploadedDocs);
      const { farmer } = await api.register({
        ...form,
        land_size_acres: Number(form.land_size_acres) || 0,
        uploaded_docs: docsList,
      });
      setFarmer(farmer);
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="grid gap-8 lg:grid-cols-5">
        {/* Left Info Panel */}
        <div className="flex flex-col justify-between rounded-3xl bg-gradient-to-br from-brand-800 to-brand-950 p-8 text-white shadow-card lg:col-span-2">
          <div>
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-600 text-white">
              <Sprout className="h-7 w-7" />
            </div>
            <h1 className="mt-5 text-3xl font-extrabold leading-tight">
              {t('auth_welcome')}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-brand-100">
              {t('auth_desc')}
            </p>

            <ul className="mt-8 space-y-3.5 text-sm text-brand-50">
              {[t('feat1_title'), t('feat2_title'), t('feat4_title'), t('feat5_title')].map((item) => (
                <li key={item} className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-brand-400" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8 flex items-start gap-2 rounded-xl bg-brand-900/70 p-3 text-xs text-brand-200">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-harvest-500" />
            <span>Upload clear sample photos only during demo testing.</span>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="card p-6 sm:p-8 lg:col-span-3">
          {mode !== 'forgot' && (
            <div className="mb-6 grid grid-cols-2 gap-2 rounded-2xl bg-cream-100 p-1.5">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                  setSuccessMsg('');
                }}
                className={`inline-flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold transition ${
                  mode === 'login' ? 'bg-white text-brand-900 shadow-sm' : 'text-stone-600'
                }`}
              >
                <LogIn className="h-4 w-4" />
                {t('farmer_login')}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError('');
                  setSuccessMsg('');
                }}
                className={`inline-flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold transition ${
                  mode === 'register' ? 'bg-white text-brand-900 shadow-sm' : 'text-stone-600'
                }`}
              >
                <UserPlus className="h-4 w-4" />
                {t('new_registration')}
              </button>
            </div>
          )}

          {error && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
              {error}
            </div>
          )}

          {successMsg && (
            <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
              {successMsg}
            </div>
          )}

          {/* LOGIN */}
          {mode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="label-text">{t('mobile_number')}</label>
                <input
                  type="tel"
                  required
                  placeholder="10-digit mobile number"
                  value={loginMobile}
                  onChange={(e) => setLoginMobile(e.target.value)}
                  className="input-field"
                />
              </div>
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-sm font-semibold text-stone-700">{t('pin_password')}</label>
                  <button
                    type="button"
                    onClick={() => {
                      setForgotMobile(loginMobile);
                      setOtpSent(false);
                      setDemoOtp('');
                      setError('');
                      setSuccessMsg('');
                      setMode('forgot');
                    }}
                    className="text-xs font-bold text-brand-700 hover:underline"
                  >
                    Forgot Password?
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showLoginPw ? 'text' : 'password'}
                    placeholder="Enter password / PIN"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="input-field !pr-12"
                  />
                  <button
                    type="button"
                    aria-label={showLoginPw ? 'Hide password' : 'Show password'}
                    onClick={() => setShowLoginPw((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-stone-500 hover:bg-stone-100 hover:text-brand-800"
                  >
                    {showLoginPw ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading ? t('signing_in') : t('sign_in')}
              </button>
              <p className="text-center text-xs text-stone-500">
                {t('new_farmer_q')}{' '}
                <button
                  type="button"
                  onClick={() => setMode('register')}
                  className="font-bold text-brand-700 hover:underline"
                >
                  {t('register_here')}
                </button>
              </p>
            </form>
          )}

          {/* FORGOT PASSWORD WITH OTP */}
          {mode === 'forgot' && (
            <form onSubmit={handleForgotReset} className="space-y-4">
              <div className="flex items-center gap-2.5 border-b border-stone-100 pb-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-100 text-brand-800">
                  <KeyRound className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-brand-950">Reset Password with OTP</h2>
                  <p className="text-xs text-stone-500">Verify the 6-digit OTP sent to your mobile number.</p>
                </div>
              </div>

              <div>
                <label className="label-text">Registered Mobile Number *</label>
                <div className="flex gap-2">
                  <input
                    type="tel"
                    required
                    disabled={otpSent}
                    placeholder="10-digit mobile number"
                    value={forgotMobile}
                    onChange={(e) => setForgotMobile(e.target.value)}
                    className="input-field flex-1 disabled:bg-stone-100"
                  />
                  <button
                    type="button"
                    disabled={loading || !forgotMobile.trim()}
                    onClick={handleSendOtp}
                    className="btn-secondary shrink-0 !px-4 !text-sm"
                  >
                    {otpSent ? 'Resend OTP' : 'Send OTP'}
                  </button>
                </div>
              </div>

              {otpSent && (
                <>
                  {demoOtp && (
                    <div className="rounded-xl border border-amber-300 bg-harvest-50 px-4 py-2.5 text-xs text-amber-900">
                      <strong>Demo SMS OTP</strong> (no SMS gateway connected):{' '}
                      <span className="font-mono text-base font-extrabold tracking-widest text-brand-900">
                        {demoOtp}
                      </span>
                    </div>
                  )}

                  <div>
                    <label className="label-text">Enter 6-Digit OTP *</label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      placeholder="6-digit OTP"
                      value={forgotOtp}
                      onChange={(e) => setForgotOtp(e.target.value.replace(/\D/g, ''))}
                      className="input-field font-mono tracking-widest"
                    />
                  </div>

                  <div>
                    <label className="label-text">New Password / PIN *</label>
                    <div className="relative">
                      <input
                        type={showForgotPw ? 'text' : 'password'}
                        required
                        minLength={4}
                        placeholder="Minimum 4 characters"
                        value={forgotNewPassword}
                        onChange={(e) => setForgotNewPassword(e.target.value)}
                        className="input-field !pr-12"
                      />
                      <button
                        type="button"
                        aria-label={showForgotPw ? 'Hide password' : 'Show password'}
                        onClick={() => setShowForgotPw((s) => !s)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-stone-500 hover:bg-stone-100 hover:text-brand-800"
                      >
                        {showForgotPw ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                    </div>
                  </div>

                  <button type="submit" disabled={loading} className="btn-primary w-full">
                    {loading ? 'Verifying...' : 'Verify OTP & Reset Password'}
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => {
                  setError('');
                  setSuccessMsg('');
                  setOtpSent(false);
                  setDemoOtp('');
                  setMode('login');
                }}
                className="btn-secondary w-full !py-2.5 !text-sm"
              >
                Back to Login
              </button>
            </form>
          )}

          {/* REGISTRATION WITH DOCUMENT PHOTO UPLOADS */}
          {mode === 'register' && (
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label-text">{t('farmer_name')} *</label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g., Srinivas Rao"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text">{t('mobile_number')} *</label>
                  <input
                    type="tel"
                    required
                    value={form.mobile}
                    onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                    placeholder="10-digit mobile number"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text">{t('state')} *</label>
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
                  <label className="label-text">{t('district')} *</label>
                  <input
                    required
                    value={form.district}
                    onChange={(e) => setForm({ ...form, district: e.target.value })}
                    placeholder="e.g., Nalgonda"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text">{t('village')}</label>
                  <input
                    value={form.village}
                    onChange={(e) => setForm({ ...form, village: e.target.value })}
                    placeholder="e.g., Miryalaguda"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text">{t('land_size')}</label>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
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

              <div>
                <label className="label-text">{t('create_password')}</label>
                <div className="relative">
                  <input
                    type={showRegPw ? 'text' : 'password'}
                    placeholder="Minimum 4 characters"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    className="input-field !pr-12"
                  />
                  <button
                    type="button"
                    aria-label={showRegPw ? 'Hide password' : 'Show password'}
                    onClick={() => setShowRegPw((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-stone-500 hover:bg-stone-100 hover:text-brand-800"
                  >
                    {showRegPw ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              {/* Upload Clear Photos of Common Documents */}
              <div className="rounded-2xl border border-brand-200 bg-brand-50/60 p-4">
                <p className="text-sm font-bold text-brand-950">
                  Upload Clear Photos of Common Documents
                </p>
                <p className="mt-0.5 text-xs text-stone-600">
                  We automatically check photo clarity (brightness, sharpness, resolution). Official authenticity verification requires UIDAI / DigiLocker APIs.
                </p>

                {photoError && (
                  <p className="mt-2 rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700">
                    {photoError}
                  </p>
                )}

                <div className="mt-3 grid grid-cols-2 gap-3">
                  {COMMON_DOC_OPTIONS.map((doc) => {
                    const uploaded = uploadedDocs[doc.key];
                    return (
                      <div
                        key={doc.key}
                        className="rounded-xl border border-stone-200 bg-white p-2.5 text-center"
                      >
                        <p className="mb-2 text-xs font-bold text-stone-800">{doc.label}</p>
                        {uploaded ? (
                          <div className="relative">
                            <img
                              src={uploaded.image_data}
                              alt={doc.label}
                              className="h-20 w-full rounded-lg object-cover"
                            />
                            <span className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700">
                              <CheckCircle2 className="h-3.5 w-3.5" /> Photo Verified (Quality OK)
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setUploadedDocs((prev) => {
                                  const next = { ...prev };
                                  delete next[doc.key];
                                  return next;
                                })
                              }
                              className="absolute right-1 top-1 rounded-full bg-white/90 p-1 text-red-600 shadow"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ) : (
                          <label className="flex h-20 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-brand-200 bg-cream-50 text-brand-700 transition hover:border-brand-500 hover:bg-brand-50">
                            <Camera className="h-5 w-5" />
                            <span className="text-[11px] font-bold">Upload Photo</span>
                            <input
                              type="file"
                              accept="image/*"
                              capture="environment"
                              className="hidden"
                              onChange={(e) => handleDocFileChange(doc.key, e.target.files?.[0])}
                            />
                          </label>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading ? t('creating_account') : t('create_account')}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
