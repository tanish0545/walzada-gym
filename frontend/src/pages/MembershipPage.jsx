import { useState } from 'react';
import { useOutletContext, Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Check, Info, MessageCircle, Phone, Sparkles, ShieldCheck } from 'lucide-react';
import SeoHead from '../components/SeoHead';
import { Reveal } from '../components/MotionPrimitives';
import { useSiteData } from '../context/SiteDataContext';
import { calculateMonthlyEquivalent, formatINR } from '../data/brandDefaults';

const CARD_THEMES = [
  {
    bg: 'bg-[#F3F4F6]/65',
    border: 'border-[#E5E7EB]',
    selectedRing: 'ring-2 ring-[#EF4444]',
    badge: 'bg-white text-[#18212F] border-[#E5E7EB]',
    btn: 'bg-[#18212F] text-white hover:bg-[#18212F]/90',
    checkColor: '#319B70',
  },
  {
    bg: 'bg-[#F1FAF4]',
    border: 'border-[#319B70]/30',
    selectedRing: 'ring-2 ring-[#319B70]',
    badge: 'bg-white text-[#2F7D4E] border-[#319B70]/30',
    btn: 'bg-[#319B70] text-white hover:opacity-95',
    checkColor: '#319B70',
  },
  {
    bg: 'bg-[#FFF9F5]',
    border: 'border-[#FF8A50]/35',
    selectedRing: 'ring-2 ring-[#FF8A50]',
    badge: 'bg-white text-[#DC2626] border-[#FF8A50]/35',
    btn: 'bg-[#FF8A50] text-white hover:opacity-95',
    checkColor: '#EF4444',
  },
  {
    bg: 'bg-gradient-to-b from-[#FFF9F5] to-white',
    border: 'border-2 border-[#EF4444]',
    selectedRing: 'ring-2 ring-[#EF4444]',
    badge: 'bg-[#EF4444] text-white border-[#EF4444]',
    btn: 'bg-[#EF4444] text-white shadow-md hover:bg-[#DC2626]',
    checkColor: '#EF4444',
  },
];

export default function MembershipPage() {
  const { openJoinModal } = useOutletContext();
  const { plans, settings } = useSiteData();
  const reduced = useReducedMotion();
  const activePlans = plans.filter((p) => Number(p.is_active) !== 0);
  const [selectedId, setSelectedId] = useState(
    activePlans.find((p) => Number(p.is_featured) === 1)?.id || activePlans[0]?.id || 1
  );
  const whatsappDigits = (settings?.whatsapp_number || '').replace(/\D/g, '');

  return (
    <>
      <SeoHead
        title="Membership Plans"
        description="Walzade Health & Fitness Club membership plans in Nashik: 1 Month (₹1,199), 4 Months (₹4,299), 8 Months (₹8,000), and 12 Months (₹12,999)."
        path="/membership"
      />

      {/* Header */}
      <section className="bg-gradient-to-b from-[#FFF9F5] to-white py-14 sm:py-18 border-b border-[#E5E7EB] overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <Reveal>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#E5E7EB] px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#EF4444]">
              <Sparkles className="h-3.5 w-3.5" /> Club Membership Plans
            </span>
            <h1 className="mt-4 font-display text-4xl sm:text-5xl font-extrabold text-[#18212F]">
              Choose Your Membership Duration
            </h1>
            <p className="mt-3 max-w-2xl mx-auto text-base sm:text-lg text-[#5F6577]">
              Achieve Your Fitness Goals With Expert Guidance. Select any duration to submit a membership enquiry at Walzade Health &amp; Fitness Club, Nashik.
            </p>
          </Reveal>
        </div>
      </section>

      {/* 4 Colourful Membership Cards */}
      <section className="py-14 sm:py-18 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
            {activePlans.map((plan, idx) => {
              const theme = CARD_THEMES[idx % CARD_THEMES.length];
              const monthlyEq = calculateMonthlyEquivalent(plan.price_inr, plan.duration_months);
              const isSelected = Number(selectedId) === Number(plan.id);

              return (
                <motion.div
                  key={plan.id || plan.slug}
                  initial={reduced ? false : { opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: idx * 0.07 }}
                  whileHover={reduced ? undefined : { y: -6 }}
                  whileTap={reduced ? undefined : { scale: 0.99 }}
                  onClick={() => setSelectedId(plan.id)}
                  className={`relative rounded-3xl p-6 sm:p-7 border flex flex-col justify-between cursor-pointer transition-all ${
                    theme.bg
                  } ${theme.border} ${isSelected ? theme.selectedRing : 'shadow-xs'}`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className={`rounded-xl border px-3 py-1 text-xs font-bold ${theme.badge}`}>
                        {plan.duration_label}
                      </span>
                      <span className="text-xs font-bold text-[#5F6577]">
                        ≈ {formatINR(monthlyEq)}/mo
                      </span>
                    </div>

                    <h2 className="mt-5 font-display text-2xl font-bold text-[#191B24]">
                      {plan.name}
                    </h2>

                    <div className="mt-3">
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-display text-4xl font-extrabold text-[#191B24]">
                          {formatINR(plan.price_inr)}
                        </span>
                        <span className="text-xs font-medium text-[#5F6577]">
                          / {plan.duration_label}
                        </span>
                      </div>
                      <p className="mt-1 text-xs font-semibold text-[#5F6577]">
                        Monthly equivalent: {formatINR(monthlyEq)} per month
                      </p>
                    </div>

                    <p className="mt-3 text-sm text-[#5F6577] leading-relaxed">
                      {plan.subtitle}
                    </p>

                    <div className="mt-5 pt-5 border-t border-[#E8EAF0] space-y-2.5">
                      {(plan.features || []).map((feat) => (
                        <div key={feat} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#191B24]">
                          <Check className="h-4 w-4 shrink-0 mt-0.5" style={{ color: theme.checkColor }} />
                          <span>{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedId(plan.id);
                      openJoinModal(plan);
                    }}
                    className={`mt-7 w-full inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-sm font-bold transition-all cursor-pointer ${theme.btn}`}
                  >
                    Select {plan.duration_label}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </motion.div>
              );
            })}
          </div>

          <div className="mt-8 rounded-2xl bg-[#FFF7F2] border border-[#E8EAF0] p-4 sm:p-5 flex items-start gap-3">
            <Info className="h-5 w-5 text-[#4A90E2] shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm text-[#5F6577] leading-relaxed">
              <strong className="text-[#191B24]">Membership Enquiry Notice:</strong> Selecting a plan submits a membership enquiry directly to our club database with a reference number. Online payments are not charged here, and memberships become active only after direct verification at the gym.
            </p>
          </div>
        </div>
      </section>

      {/* Plan Comparison Table */}
      <section className="py-14 sm:py-18 bg-[#F3F4F6]/65 border-t border-[#E5E7EB] overflow-hidden">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-10">
          <div>
            <Reveal className="mb-8">
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#18212F]">
                Plan Comparison
              </h2>
              <p className="mt-1.5 text-sm text-[#697386]">
                Compare plan durations, total fees in ₹, and exact monthly equivalents.
              </p>
            </Reveal>

            <div className="overflow-x-auto rounded-3xl bg-white border border-[#E5E7EB] shadow-xs">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="bg-[#FFF9F5] border-b border-[#E5E7EB] text-xs font-bold uppercase tracking-wider text-[#697386]">
                    <th className="py-4 px-6">Plan</th>
                    <th className="py-4 px-5">Duration</th>
                    <th className="py-4 px-5">Total Fee</th>
                    <th className="py-4 px-5">Monthly Equivalent</th>
                    <th className="py-4 px-6 text-right">Enquiry</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB] text-sm">
                  {activePlans.map((plan) => {
                    const monthlyEq = calculateMonthlyEquivalent(plan.price_inr, plan.duration_months);
                    return (
                      <tr key={plan.id || plan.slug} className="hover:bg-[#FFF9F5]/60 transition-colors">
                        <td className="py-4 px-6 font-bold text-[#18212F]">{plan.name}</td>
                        <td className="py-4 px-5 text-[#697386]">{plan.duration_label}</td>
                        <td className="py-4 px-5 font-display font-extrabold text-[#18212F]">
                          {formatINR(plan.price_inr)}
                        </td>
                        <td className="py-4 px-5 font-semibold text-[#319B70]">
                          {formatINR(monthlyEq)} / month
                        </td>
                        <td className="py-4 px-6 text-right">
                          <button
                            type="button"
                            onClick={() => openJoinModal(plan)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFF9F5] border border-[#EF4444]/30 px-3.5 py-2 text-xs font-bold text-[#EF4444] hover:bg-[#EF4444] hover:text-white transition-colors cursor-pointer"
                          >
                            <ShieldCheck className="h-3.5 w-3.5" />
                            Enquire
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Direct Contact & WhatsApp Desk CTA */}
          <div className="rounded-3xl bg-white border border-[#E5E7EB] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h3 className="font-display text-xl font-bold text-[#18212F]">
                Prefer to Visit the Club or Speak With Our Desk First?
              </h3>
              <p className="mt-1.5 text-sm text-[#697386] max-w-2xl">
                Connect directly for batch timings, coach availability, or a floor walkthrough in Nashik before confirming your membership duration.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              {whatsappDigits.length >= 10 && (
                <a
                  href={`https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
                    'Hello Walzade Health & Fitness Club, I would like to enquire about membership plans.'
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#319B70] px-5 py-3 text-sm font-bold text-white hover:opacity-95 transition-opacity"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp Desk
                </a>
              )}
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-xl bg-[#18212F] px-5 py-3 text-sm font-bold text-white hover:bg-[#18212F]/90 transition-colors"
              >
                <Phone className="h-4 w-4" />
                Contact &amp; Visit Info
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
