import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Clock, ShieldCheck, X } from 'lucide-react';
import { api } from '../services/api';
import { useSiteData } from '../context/SiteDataContext';
import { calculateMonthlyEquivalent, formatINR } from '../data/brandDefaults';

const FITNESS_GOALS = [
  'Weight Management & Fat Loss',
  'Muscle Building',
  'Strength Training',
  'General Fitness & Mobility',
  'Functional & Athletic Conditioning',
  'Beginner Guided Routine',
];

const TRAINING_SLOTS = [
  'Morning (5:30 AM – 12:30 PM)',
  'Evening (4:00 PM – 9:30 PM)',
  'Extended Evening (up to 10:00 PM)',
  'Flexible Schedule',
];

export default function MembershipModal({ isOpen, initialPlan, onClose }) {
  const { plans, settings } = useSiteData();
  const activePlans = plans.filter((p) => Number(p.is_active) !== 0);

  const [selectedPlanId, setSelectedPlanId] = useState(initialPlan?.id || activePlans[0]?.id || 1);
  const [form, setForm] = useState({
    customer_name: '',
    mobile_number: '',
    fitness_goal: FITNESS_GOALS[0],
    preferred_time: TRAINING_SLOTS[0],
    wants_gym_visit: true,
    notes: '',
    website: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState(null);

  useEffect(() => {
    if (initialPlan?.id) {
      setSelectedPlanId(initialPlan.id);
    } else if (activePlans.length > 0) {
      const featured = activePlans.find((p) => Number(p.is_featured) === 1) || activePlans[0];
      setSelectedPlanId(featured.id);
    }
    setError('');
    setConfirmation(null);
  }, [initialPlan, isOpen]);

  const selectedPlan =
    activePlans.find((p) => Number(p.id) === Number(selectedPlanId)) || activePlans[0];

  const monthlyEq = selectedPlan
    ? calculateMonthlyEquivalent(selectedPlan.price_inr, selectedPlan.duration_months)
    : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const name = form.customer_name.trim();
    const digits = form.mobile_number.replace(/[^\d]/g, '');

    if (name.length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (digits.length < 10 || digits.length > 13) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.submitMembershipEnquiry({
        plan_id: selectedPlan?.id,
        customer_name: name,
        mobile_number: form.mobile_number.trim(),
        fitness_goal: form.fitness_goal,
        preferred_time: form.preferred_time,
        wants_gym_visit: form.wants_gym_visit ? 1 : 0,
        notes: form.notes.trim(),
        website: form.website,
      });
      setConfirmation(res.data);
    } catch (err) {
      setError(err.message || 'Unable to submit enquiry right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto bg-[#18212F]/35 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="membership-enquiry-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 10 }}
            transition={{ duration: 0.2 }}
            className="relative w-full max-w-2xl rounded-2xl bg-white border border-[#E5E7EB] shadow-2xl overflow-hidden my-auto"
          >
            <div className="flex items-center justify-between px-6 py-5 bg-[#FFF9F5] border-b border-[#E5E7EB]">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#EF4444]">
                  Membership Enquiry Desk
                </span>
                <h2 id="membership-enquiry-title" className="font-display text-xl sm:text-2xl font-bold text-[#18212F] mt-0.5">
                  Start Your Training at Walzade
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-white border border-[#E5E7EB] text-[#697386] hover:text-[#18212F] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {confirmation ? (
              <div className="p-6 sm:p-8 text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#319B70]/10 border border-[#319B70]/30 text-[#319B70]">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <h3 className="font-display text-2xl font-bold text-[#18212F]">
                  Enquiry Saved Successfully
                </h3>
                <p className="mt-2 text-sm text-[#697386] max-w-md mx-auto">
                  Thank you, <span className="font-semibold text-[#18212F]">{confirmation.customer_name}</span>. Your enquiry for{' '}
                  <span className="font-semibold text-[#18212F]">{confirmation.plan_name_snapshot}</span> ({formatINR(confirmation.plan_price_snapshot)}) has been saved.
                </p>

                <div className="mt-5 inline-flex flex-col items-center rounded-2xl bg-[#FFF9F5] border border-[#E5E7EB] px-6 py-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#697386]">
                    Reference Number
                  </span>
                  <span className="mt-1 font-display text-2xl font-extrabold text-[#DC2626]">
                    {confirmation.reference_number}
                  </span>
                </div>

                <div className="mt-6 rounded-2xl bg-[#F3F4F6] border border-[#E5E7EB] p-4 text-left text-xs sm:text-sm text-[#697386] space-y-1">
                  <p className="font-bold text-[#18212F]">Enrollment Note:</p>
                  <p>
                    This submits a club enquiry only (no online payment processed or membership activated yet). Our Nashik club team will reach out regarding your visit or enrollment.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  className="mt-6 inline-flex items-center justify-center rounded-xl brand-cta-bg px-6 py-3 text-sm font-bold text-white cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5">
                <div className="rounded-2xl bg-[#FFF9F5] border border-[#E5E7EB] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-[#697386]">
                        Selected Duration
                      </span>
                      <div className="mt-1.5 flex flex-wrap gap-2">
                        {activePlans.map((plan) => {
                          const isSelected = Number(plan.id) === Number(selectedPlan?.id);
                          return (
                            <button
                              key={plan.id}
                              type="button"
                              onClick={() => setSelectedPlanId(plan.id)}
                              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all cursor-pointer border ${
                                isSelected
                                  ? 'bg-[#EF4444] text-white border-[#EF4444]'
                                  : 'bg-white text-[#18212F] border-[#E5E7EB] hover:border-[#18212F]'
                              }`}
                            >
                              {plan.duration_label} · {formatINR(plan.price_inr)}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    {selectedPlan && (
                      <div className="text-left sm:text-right">
                        <div className="font-display text-2xl font-extrabold text-[#18212F]">
                          {formatINR(selectedPlan.price_inr)}
                        </div>
                        <div className="text-xs font-semibold text-[#697386]">
                          {selectedPlan.duration_label} · ≈ {formatINR(monthlyEq)}/mo
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="hidden" aria-hidden="true">
                  <input
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={form.website}
                    onChange={(e) => setForm((f) => ({ ...f, website: e.target.value }))}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wide text-[#697386] mb-1.5">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={100}
                      placeholder="Your full name"
                      value={form.customer_name}
                      onChange={(e) => setForm((f) => ({ ...f, customer_name: e.target.value }))}
                      className="w-full rounded-xl bg-white border border-[#E5E7EB] px-4 py-2.5 text-sm text-[#18212F] focus:outline-none focus:border-[#EF4444]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wide text-[#697386] mb-1.5">
                      Mobile Number *
                    </label>
                    <input
                      type="tel"
                      required
                      maxLength={20}
                      placeholder="10-digit mobile number"
                      value={form.mobile_number}
                      onChange={(e) => setForm((f) => ({ ...f, mobile_number: e.target.value }))}
                      className="w-full rounded-xl bg-white border border-[#E5E7EB] px-4 py-2.5 text-sm text-[#18212F] focus:outline-none focus:border-[#EF4444]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wide text-[#697386] mb-1.5">
                      Fitness Goal
                    </label>
                    <select
                      value={form.fitness_goal}
                      onChange={(e) => setForm((f) => ({ ...f, fitness_goal: e.target.value }))}
                      className="w-full rounded-xl bg-white border border-[#E5E7EB] px-4 py-2.5 text-sm text-[#18212F] focus:outline-none focus:border-[#EF4444]"
                    >
                      {FITNESS_GOALS.map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wide text-[#697386] mb-1.5">
                      Preferred Training Timing
                    </label>
                    <select
                      value={form.preferred_time}
                      onChange={(e) => setForm((f) => ({ ...f, preferred_time: e.target.value }))}
                      className="w-full rounded-xl bg-white border border-[#E5E7EB] px-4 py-2.5 text-sm text-[#18212F] focus:outline-none focus:border-[#EF4444]"
                    >
                      {TRAINING_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <label className="flex items-start gap-3 rounded-xl bg-[#F3F4F6] border border-[#E5E7EB] p-3.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.wants_gym_visit}
                    onChange={(e) => setForm((f) => ({ ...f, wants_gym_visit: e.target.checked }))}
                    className="mt-0.5 h-4 w-4 rounded accent-[#EF4444]"
                  />
                  <span className="text-sm text-[#18212F]">
                    <span className="font-semibold">I would like to visit the gym first</span>
                    <span className="block text-xs text-[#697386] mt-0.5">
                      Inspect our equipment stations and meet the coaching team in Nashik before enrolling.
                    </span>
                  </span>
                </label>

                {error && (
                  <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
                    {error}
                  </div>
                )}

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                  <div className="flex items-center gap-2 text-xs text-[#697386]">
                    <ShieldCheck className="h-4 w-4 text-[#319B70] shrink-0" />
                    <span>Enquiry saved directly. No payment required online.</span>
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-2 rounded-xl brand-cta-bg px-6 py-3 text-sm font-bold text-white shadow-sm disabled:opacity-60 cursor-pointer"
                  >
                    {submitting ? 'Submitting...' : 'Submit Membership Enquiry'}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex items-center gap-2 text-[11px] text-[#697386] pt-2 border-t border-[#E5E7EB]">
                  <Clock className="h-3.5 w-3.5 text-[#FF8A50]" />
                  <span>
                    {settings.working_days}: Morning {settings.morning_hours} · Evening {settings.evening_hours} ({settings.extended_closing})
                  </span>
                </div>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
