import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogIn, ShieldAlert, Sparkles, Sprout, UserPlus } from 'lucide-react';
import { api } from '../api/client';
import { useApp } from '../context/AppContext';
import { FARMING_TYPES, INDIAN_STATES } from '../data/constants';
import { LANGUAGE_OPTIONS } from '../i18n/translations';
import type { Language } from '../types';

export const AuthPage: React.FC = () => {
  const { setFarmer, t, language, localizeFarmingType } = useApp();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Login state
  const [loginMobile, setLoginMobile] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register state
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

  const handleDemoLogin = async () => {
    setError('');
    setLoading(true);
    try {
      const { farmer } = await api.demoLogin();
      setFarmer(farmer);
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Demo login failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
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

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { farmer } = await api.register({
        ...form,
        land_size_acres: Number(form.land_size_acres) || 0,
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

            {/* Demo Login Card for Judges */}
            <div className="mt-8 rounded-2xl border border-harvest-500/40 bg-white/10 p-5 backdrop-blur">
              <div className="flex items-center gap-2 text-sm font-bold text-harvest-100">
                <Sparkles className="h-4 w-4 text-harvest-500" />
                {t('demo_login_judges')}
              </div>
              <p className="mt-1.5 text-xs text-brand-100">
                {t('demo_login_desc')}
              </p>
              <button
                type="button"
                onClick={handleDemoLogin}
                disabled={loading}
                className="btn-accent mt-4 w-full !py-2.5 !text-sm"
              >
                {loading ? t('starting_demo') : t('demo_login')}
              </button>
            </div>
          </div>

          <div className="mt-8 flex items-start gap-2 rounded-xl bg-brand-900/70 p-3 text-xs text-brand-200">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-harvest-500" />
            <span>{t('privacy_note')}</span>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="card p-6 sm:p-8 lg:col-span-3">
          <div className="mb-6 grid grid-cols-2 gap-2 rounded-2xl bg-cream-100 p-1.5">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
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
              }}
              className={`inline-flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold transition ${
                mode === 'register' ? 'bg-white text-brand-900 shadow-sm' : 'text-stone-600'
              }`}
            >
              <UserPlus className="h-4 w-4" />
              {t('new_registration')}
            </button>
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
              {error}
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="label-text">{t('mobile_number')}</label>
                <input
                  type="tel"
                  required
                  placeholder="9876543210"
                  value={loginMobile}
                  onChange={(e) => setLoginMobile(e.target.value)}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">{t('pin_password')}</label>
                <input
                  type="password"
                  placeholder="demo123"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="input-field"
                />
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
          ) : (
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
                    placeholder="9876543210"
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
                <input
                  type="password"
                  placeholder="****"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="input-field"
                />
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
