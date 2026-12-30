import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  Lock,
  Plus,
  Trash2,
  Users,
} from 'lucide-react';
import { api } from '../api/client';
import { useApp } from '../context/AppContext';
import { PaymentModal } from '../components/PaymentModal';
import { FARMING_TYPES, INDIAN_STATES } from '../data/constants';
import type { EligibilityResponse, ManagedFarmer } from '../types';

export const AgentPage: React.FC = () => {
  const { farmer, plans } = useApp();
  const [managed, setManaged] = useState<ManagedFarmer[]>([]);
  const [showPayModal, setShowPayModal] = useState(false);
  const [selectedEval, setSelectedEval] = useState<{
    farmer: ManagedFarmer;
    evaluation: EligibilityResponse;
  } | null>(null);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    name: '',
    mobile: '',
    state: 'Telangana',
    district: '',
    village: '',
    owns_land: 'yes',
    land_size_acres: '2',
    farming_type: 'Food Crops',
    farmer_category: 'individual',
    has_bank_account: 'yes',
  });

  const loadManaged = async () => {
    try {
      const res = await api.getManagedFarmers(farmer?.id || null);
      setManaged(res.farmers);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadManaged();
  }, [farmer?.id]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!plans.agentUnlocked) {
      setShowPayModal(true);
      return;
    }
    setError('');
    setAdding(true);
    try {
      const res = await api.addManagedFarmer({
        ...form,
        agent_farmer_id: farmer?.id || null,
        land_size_acres: Number(form.land_size_acres) || 0,
      });
      setManaged((prev) => [res.farmer, ...prev]);
      setSelectedEval({ farmer: res.farmer, evaluation: res.evaluation });
      setForm({
        ...form,
        name: '',
        mobile: '',
        village: '',
        land_size_acres: '2',
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add farmer.');
    } finally {
      setAdding(false);
    }
  };

  const handleInspect = async (id: number) => {
    const res = await api.checkManagedFarmer(id);
    setSelectedEval(res);
  };

  const handleDelete = async (id: number) => {
    await api.deleteManagedFarmer(id);
    setManaged((prev) => prev.filter((m) => m.id !== id));
    if (selectedEval?.farmer.id === id) setSelectedEval(null);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Header Banner */}
      <div className="flex flex-col justify-between gap-5 rounded-3xl bg-gradient-to-br from-brand-800 to-brand-950 p-6 text-white shadow-card md:flex-row md:items-center sm:p-8">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-brand-100">
            <Users className="h-4 w-4" />
            Multi-Farmer Bulk Plan
          </span>
          <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">
            Check Eligibility for Many Farmers With 1 Login
          </h1>
          <p className="mt-1.5 text-sm text-brand-100">
            Ideal for CSC operators, FPOs, village agents, and agri-shops • Includes unlimited Voice Assistant access.
          </p>
        </div>

        <div className="shrink-0 rounded-2xl border border-white/20 bg-white/10 px-6 py-4 text-center backdrop-blur">
          <p className="text-3xl font-extrabold text-white">₹799</p>
          <p className="text-xs font-semibold text-brand-200">per month</p>
          {plans.agentUnlocked ? (
            <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-emerald-500 px-3 py-1 text-xs font-bold text-white">
              <CheckCircle2 className="h-3.5 w-3.5" /> Active
            </span>
          ) : (
            <button
              onClick={() => setShowPayModal(true)}
              className="btn-accent mt-2.5 !px-4 !py-2 !text-sm"
            >
              <Lock className="h-3.5 w-3.5" /> Subscribe Now
            </button>
          )}
        </div>
      </div>

      {/* Add Farmer + List */}
      <div className="mt-8 grid gap-6 lg:grid-cols-5">
        <form onSubmit={handleAdd} className="card p-6 lg:col-span-2">
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-brand-950">
            <Plus className="h-5 w-5 text-brand-700" />
            Add Farmer & Check Eligibility
          </h2>

          {error && (
            <div className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {error}
            </div>
          )}

          <div className="mt-4 space-y-3">
            <div>
              <label className="label-text">Farmer Name *</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g., Srinivas Rao"
                className="input-field !py-2.5"
              />
            </div>
            <div>
              <label className="label-text">Mobile Number</label>
              <input
                value={form.mobile}
                onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                placeholder="Optional"
                className="input-field !py-2.5"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label-text">State *</label>
                <select
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  className="input-field !py-2.5"
                >
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label-text">District *</label>
                <input
                  required
                  value={form.district}
                  onChange={(e) => setForm({ ...form, district: e.target.value })}
                  placeholder="District"
                  className="input-field !py-2.5"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label-text">Land (Acres)</label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  value={form.land_size_acres}
                  onChange={(e) => setForm({ ...form, land_size_acres: e.target.value })}
                  className="input-field !py-2.5"
                />
              </div>
              <div>
                <label className="label-text">Owns Land?</label>
                <select
                  value={form.owns_land}
                  onChange={(e) => setForm({ ...form, owns_land: e.target.value })}
                  className="input-field !py-2.5"
                >
                  <option value="yes">Yes</option>
                  <option value="no">No / Tenant</option>
                  <option value="unsure">Unsure</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label-text">Farming Type</label>
                <select
                  value={form.farming_type}
                  onChange={(e) => setForm({ ...form, farming_type: e.target.value })}
                  className="input-field !py-2.5"
                >
                  {FARMING_TYPES.map((ft) => (
                    <option key={ft} value={ft}>{ft}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label-text">Bank Account?</label>
                <select
                  value={form.has_bank_account}
                  onChange={(e) => setForm({ ...form, has_bank_account: e.target.value })}
                  className="input-field !py-2.5"
                >
                  <option value="yes">Yes</option>
                  <option value="no">No</option>
                </select>
              </div>
            </div>
          </div>

          <button type="submit" disabled={adding} className="btn-primary mt-5 w-full">
            {plans.agentUnlocked ? (
              <ClipboardCheck className="h-5 w-5" />
            ) : (
              <Lock className="h-5 w-5" />
            )}
            {adding
              ? 'Checking...'
              : plans.agentUnlocked
              ? 'Add Farmer & Check'
              : 'Unlock ₹799/mo Plan to Add'}
          </button>
        </form>

        {/* Managed Farmers Table + Result */}
        <div className="space-y-6 lg:col-span-3">
          <div className="card p-6">
            <h2 className="text-lg font-extrabold text-brand-950">
              Managed Farmers ({managed.length})
            </h2>
            {managed.length === 0 ? (
              <p className="mt-3 text-sm text-stone-500">
                No farmers added yet. Activate the ₹799/month plan and add farmers on the left to check their scheme eligibility in seconds.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {managed.map((m) => (
                  <div
                    key={m.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-cream-50/70 p-4"
                  >
                    <div>
                      <p className="font-extrabold text-stone-900">{m.name}</p>
                      <p className="text-xs text-stone-600">
                        {m.district}, {m.state} • {m.land_size_acres} acres • {m.farming_type}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                        {m.eligible_count} matches
                      </span>
                      <button
                        onClick={() => handleInspect(m.id)}
                        className="btn-secondary !px-3 !py-1.5 !text-xs"
                      >
                        View
                      </button>
                      <button
                        onClick={() => handleDelete(m.id)}
                        className="rounded-lg p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {selectedEval && (
            <div className="card p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-extrabold text-brand-950">
                  Eligibility Report: {selectedEval.farmer.name}
                </h3>
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                  {selectedEval.evaluation.counts.potentially_eligible} Potentially Eligible
                </span>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {selectedEval.evaluation.results.potentially_eligible.map((item) => (
                  <div key={item.slug} className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5">
                    <p className="font-bold text-emerald-950">{item.short_name}</p>
                    <p className="mt-0.5 text-xs text-emerald-800">{item.category}</p>
                    <a
                      href={item.official_url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-brand-700 hover:underline"
                    >
                      Official Portal <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <PaymentModal
        open={showPayModal}
        planKey="agent_799"
        onClose={() => setShowPayModal(false)}
      />
    </div>
  );
};
