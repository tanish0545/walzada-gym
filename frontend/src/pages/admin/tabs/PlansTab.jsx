import { useEffect, useState } from 'react';
import { Plus, Save, Trash2, CheckCircle2 } from 'lucide-react';
import { api } from '../../../services/api';
import { calculateMonthlyEquivalent, formatINR } from '../../../data/brandDefaults';

export default function PlansTab({ onSiteChanged }) {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const loadPlans = async () => {
    setLoading(true);
    try {
      const res = await api.getAdminPlans();
      setPlans(res.data || []);
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPlans();
  }, []);

  const startNew = () => {
    setEditing({
      id: null,
      name: '',
      duration_months: 3,
      duration_label: '3 Months',
      price_inr: 3299,
      subtitle: '',
      featuresText: 'Full access to modern equipment\nCoaching support',
      is_featured: 0,
      is_active: 1,
      display_order: plans.length + 1,
    });
  };

  const startEdit = (plan) => {
    setEditing({
      ...plan,
      featuresText: (plan.features || []).join('\n'),
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setMsg('');
    setErr('');
    const payload = {
      name: editing.name,
      duration_months: Number(editing.duration_months),
      duration_label: editing.duration_label,
      price_inr: Number(editing.price_inr),
      subtitle: editing.subtitle,
      features: editing.featuresText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      is_featured: Number(editing.is_featured) === 1,
      is_active: Number(editing.is_active) === 1,
      display_order: Number(editing.display_order || 1),
    };

    try {
      const res = editing.id
        ? await api.updatePlan(editing.id, payload)
        : await api.createPlan(payload);
      setPlans(res.data || []);
      setEditing(null);
      setMsg(res.message || 'Plan saved.');
      await onSiteChanged?.();
    } catch (error) {
      setErr(error.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this membership plan? Existing enquiries retain price snapshots.')) return;
    try {
      const res = await api.deletePlan(id);
      setPlans(res.data || []);
      setMsg('Membership plan deleted.');
      await onSiteChanged?.();
    } catch (error) {
      setErr(error.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-[#171923]">Membership Plans</h2>
          <p className="text-xs text-[#656B78]">Edit durations, exact prices, features, and visibility.</p>
        </div>
        <button
          type="button"
          onClick={startNew}
          className="inline-flex items-center gap-1.5 rounded-xl gradient-brand-bg px-4 py-2.5 text-xs font-bold text-white shadow-sm cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Add Membership Plan
        </button>
      </div>

      {msg && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-700 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" /> {msg}
        </div>
      )}
      {err && <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">{err}</div>}

      {editing && (
        <form onSubmit={handleSave} className="rounded-3xl bg-white border border-[#E9EAF0] p-6 space-y-4 shadow-sm">
          <h3 className="font-display text-lg font-bold text-[#171923]">
            {editing.id ? `Edit ${editing.name}` : 'Create New Plan'}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-[#656B78] mb-1">Plan Name</label>
              <input
                type="text"
                required
                value={editing.name}
                onChange={(e) => setEditing((x) => ({ ...x, name: e.target.value }))}
                className="w-full rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-[#656B78] mb-1">Months</label>
              <input
                type="number"
                min={1}
                max={36}
                required
                value={editing.duration_months}
                onChange={(e) => setEditing((x) => ({ ...x, duration_months: e.target.value }))}
                className="w-full rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-[#656B78] mb-1">Duration Label</label>
              <input
                type="text"
                required
                value={editing.duration_label}
                onChange={(e) => setEditing((x) => ({ ...x, duration_label: e.target.value }))}
                className="w-full rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-[#656B78] mb-1">Price (INR)</label>
              <input
                type="number"
                step="0.01"
                min={1}
                required
                value={editing.price_inr}
                onChange={(e) => setEditing((x) => ({ ...x, price_inr: e.target.value }))}
                className="w-full rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#656B78] mb-1">Subtitle</label>
            <input
              type="text"
              value={editing.subtitle}
              onChange={(e) => setEditing((x) => ({ ...x, subtitle: e.target.value }))}
              className="w-full rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#656B78] mb-1">Features (one per line)</label>
            <textarea
              rows={4}
              value={editing.featuresText}
              onChange={(e) => setEditing((x) => ({ ...x, featuresText: e.target.value }))}
              className="w-full rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3 py-2 text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <label className="inline-flex items-center gap-2 text-xs font-bold text-[#171923] cursor-pointer">
              <input
                type="checkbox"
                checked={Number(editing.is_active) === 1}
                onChange={(e) => setEditing((x) => ({ ...x, is_active: e.target.checked ? 1 : 0 }))}
                className="accent-[#F04438]"
              />
              Active on Public Website
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-bold text-[#171923] cursor-pointer">
              <input
                type="checkbox"
                checked={Number(editing.is_featured) === 1}
                onChange={(e) => setEditing((x) => ({ ...x, is_featured: e.target.checked ? 1 : 0 }))}
                className="accent-[#F04438]"
              />
              Featured Plan Highlight
            </label>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-4 py-2 text-xs font-bold text-[#656B78] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl gradient-brand-bg px-5 py-2 text-xs font-bold text-white cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" /> Save Plan
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="text-sm text-[#656B78]">Loading plans...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {plans.map((plan) => (
            <div key={plan.id} className="rounded-3xl bg-white border border-[#E9EAF0] p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-[#F7F8FC] border border-[#E9EAF0] px-3 py-1 text-xs font-bold text-[#171923]">
                    {plan.duration_label}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      Number(plan.is_active) === 1
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-slate-100 text-[#656B78]'
                    }`}
                  >
                    {Number(plan.is_active) === 1 ? 'Active' : 'Disabled'}
                  </span>
                </div>
                <h3 className="mt-3 font-display text-lg font-bold text-[#171923]">{plan.name}</h3>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="font-display text-2xl font-extrabold text-[#F04438]">
                    {formatINR(plan.price_inr)}
                  </span>
                  <span className="text-xs text-[#656B78]">
                    ({formatINR(calculateMonthlyEquivalent(plan.price_inr, plan.duration_months))}/mo)
                  </span>
                </div>
                <p className="mt-2 text-xs text-[#656B78]">{plan.subtitle}</p>
              </div>
              <div className="mt-4 pt-3 border-t border-[#E9EAF0] flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => startEdit(plan)}
                  className="rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3.5 py-1.5 text-xs font-bold text-[#171923] hover:border-[#F04438]/40 cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(plan.id)}
                  aria-label={`Delete ${plan.name}`}
                  className="rounded-xl bg-red-50 border border-red-200 p-1.5 text-red-600 hover:bg-red-600 hover:text-white transition-colors cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
