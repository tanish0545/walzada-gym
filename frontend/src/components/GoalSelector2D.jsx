import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Dumbbell, Info, UserCheck, Utensils } from 'lucide-react';

const GOALS = [
  {
    id: 'fat-loss',
    label: 'FAT LOSS',
    title: 'Weight Management & Steady Conditioning',
    tagline: 'Consistent Effort. Balanced Nutrition. Sustainable Habits.',
    description:
      'Focus on full-body resistance training paired with cardio conditioning, sustainable daily step goals, and everyday calorie awareness using Indian home meals.',
    image: '/images/equip-cardio-row.webp',
    alt: 'Cardio and conditioning workout environment',
    accent: '#319B70',
    workouts: [
      { label: 'Full Body', slug: 'full-body' },
      { label: 'Leg Day', slug: 'leg-day' },
      { label: 'Back Day', slug: 'back-day' },
    ],
    nutritionTips: [
      'Anchor every meal with Paneer, Dal, Curd, Sprouts, Boiled Eggs, or Grilled Chicken.',
      'Control refined oils and sugary drinks while pairing Roti or Rice with salads and fiber.',
      'Stay consistently hydrated and maintain steady sleep rather than chasing crash diets.',
    ],
    coachRecommendation:
      'Speak with our Senior Coach or 5 floor coaches to match treadmill cardio and strength circuits safely to your starting stamina.',
    milestones: [
      { phase: 'Foundation', caption: 'Familiarize yourself with floor equipment, warm-ups, and repeatable attendance.' },
      { phase: 'Consistency', caption: 'Steady 3–5 sessions weekly combining resistance and aerobic work.' },
      { phase: 'Metabolic Momentum', caption: 'Gradual workload increases matched with protein-rich Indian home meals.' },
      { phase: 'Lifestyle Habit', caption: 'Sustainable routines you can maintain through work and family commitments.' },
    ],
  },
  {
    id: 'muscle-gain',
    label: 'MUSCLE GAIN',
    title: 'Hypertrophy Splits & Progressive Strength',
    tagline: 'Disciplined Form. Progressive Loading. Recovery.',
    description:
      'Prioritize clean exercise mechanics, gradual weight or rep progression across compound and isolation splits, recovery intervals, and protein distributed evenly across meals.',
    image: '/images/workout-back-lat.webp',
    alt: 'Strength training pull exercise showing controlled lifting posture',
    accent: '#EF4444',
    workouts: [
      { label: 'Chest Day', slug: 'chest-day' },
      { label: 'Back Day', slug: 'back-day' },
      { label: 'Shoulder Day', slug: 'shoulder-day' },
      { label: 'Arm Day', slug: 'arm-day' },
      { label: 'Leg Day', slug: 'leg-day' },
    ],
    nutritionTips: [
      'Include complete protein sources across breakfast, lunch, snack, and dinner (Paneer, Dal + Rice/Roti, Curd, Eggs, Chicken, Soy).',
      'Fuel sessions with whole foods like Oats, Bananas, Chana, and Peanut Butter.',
      'Consult a qualified nutrition specialist before adding whey isolate or creatine supplements.',
    ],
    coachRecommendation:
      'Ask our coaches to review bar path and joint alignment on bench presses, rows, and squats before loading heavier weight plates.',
    milestones: [
      { phase: 'Technique Setup', caption: 'Master clean posture and range of motion on benches, cables, and racks.' },
      { phase: 'Volume Rhythm', caption: 'Settle into a structured Chest/Back/Shoulder/Arm/Leg weekly split.' },
      { phase: 'Progressive Overload', caption: 'Add small weight increments or crisp reps under coach guidance.' },
      { phase: 'Long-Term Development', caption: 'Combine consistent sleep, hydration, and adequate protein over months.' },
    ],
  },
  {
    id: 'athletic',
    label: 'ATHLETIC FITNESS',
    title: 'Functional Strength, Agility & Work Capacity',
    tagline: 'Balanced Strength. Joint Stability. Endurance.',
    description:
      'Combine multi-directional lower- and upper-body strength, core stability, unilateral control, and cardiovascular stamina for resilient everyday performance.',
    image: '/images/workout-fullbody-lunge.webp',
    alt: 'Functional single-leg lunge training beside kettlebells and racks',
    accent: '#FF8A50',
    workouts: [
      { label: 'Full Body', slug: 'full-body' },
      { label: 'Leg Day', slug: 'leg-day' },
      { label: 'Shoulder Day', slug: 'shoulder-day' },
    ],
    nutritionTips: [
      'Balance complex carbohydrates (Roti, Rice, Oats) with protein and vegetables for steady training energy.',
      'Hydrate thoroughly before, during, and after conditioning workouts.',
      'Respect recovery mobility days so knees, hips, and shoulders stay resilient.',
    ],
    coachRecommendation:
      'Coordinate with our coaching team to blend barbell lifts, cable stability drills, and functional circuits around your weekly schedule.',
    milestones: [
      { phase: 'Mobility & Core', caption: 'Establish ankle, hip, and thoracic mobility alongside core bracing.' },
      { phase: 'Unilateral Control', caption: 'Build split-stance balance and single-arm pressing/rowing stability.' },
      { phase: 'Conditioning Flow', caption: 'Pair strength circuits with structured cardiovascular pacing.' },
      { phase: 'Sustained Performance', caption: 'Maintain year-round athleticism with structured recovery habits.' },
    ],
  },
];

export default function GoalSelector2D({ onJoinClick }) {
  const [selectedId, setSelectedId] = useState('muscle-gain');
  const reduced = useReducedMotion();
  const active = GOALS.find((g) => g.id === selectedId) || GOALS[0];

  return (
    <div className="space-y-8">
      {/* Segmented Goal Switcher */}
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        {GOALS.map((goal) => {
          const isSelected = goal.id === active.id;
          return (
            <button
              key={goal.id}
              type="button"
              onClick={() => setSelectedId(goal.id)}
              className={`rounded-xl px-5 py-3 text-xs sm:text-sm font-bold tracking-wider transition-all cursor-pointer border ${
                isSelected
                  ? 'bg-[#18212F] text-white border-[#18212F] shadow-sm'
                  : 'bg-white text-[#18212F] border-[#E5E7EB] hover:border-[#18212F]'
              }`}
            >
              {goal.label}
            </button>
          );
        })}
      </div>

      {/* Photography + Recommendation Grid */}
      <AnimatePresence mode="wait">
        <motion.div
          key={active.id}
          initial={reduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduced ? undefined : { opacity: 0, y: -8 }}
          transition={{ duration: 0.28 }}
          className="rounded-2xl bg-white border border-[#E5E7EB] overflow-hidden shadow-xs"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Editorial Real Training Photograph */}
            <div className="lg:col-span-5 relative bg-[#F3F4F6] min-h-[280px] lg:min-h-[420px]">
              <img
                src={active.image}
                alt={active.alt}
                className="h-full w-full object-cover object-center"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#18212F]/85 via-[#18212F]/40 to-transparent p-6 text-white">
                <span
                  className="inline-block rounded-md px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white mb-2"
                  style={{ backgroundColor: active.accent }}
                >
                  {active.label}
                </span>
                <p className="font-display text-lg font-bold text-white leading-snug">
                  {active.tagline}
                </p>
              </div>
            </div>

            {/* Structured Coaching & Nutrition Details */}
            <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between space-y-6">
              <div>
                <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-[#18212F]">
                  {active.title}
                </h3>
                <p className="mt-2.5 text-sm sm:text-base text-[#697386] leading-relaxed">
                  {active.description}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-xl bg-[#FFF9F5] border border-[#E5E7EB] p-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#18212F] mb-3">
                    <Dumbbell className="h-4 w-4 text-[#EF4444]" /> Suitable Workout Splits
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {active.workouts.map((w) => (
                      <Link
                        key={w.slug}
                        to={`/workout-guide/${w.slug}`}
                        className="inline-flex items-center gap-1 rounded-lg bg-white border border-[#E5E7EB] px-3 py-1.5 text-xs font-bold text-[#18212F] hover:border-[#EF4444] hover:text-[#DC2626] transition-colors"
                      >
                        {w.label} <ArrowRight className="h-3 w-3" />
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl bg-[#F3F4F6]/65 border border-[#E5E7EB] p-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#18212F] mb-3">
                    <Utensils className="h-4 w-4 text-[#319B70]" /> Nutrition Fundamentals
                  </div>
                  <ul className="space-y-1.5 text-xs text-[#697386]">
                    {active.nutritionTips.map((tip) => (
                      <li key={tip} className="flex items-start gap-2">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[#319B70]" />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="rounded-xl bg-[#FFF9F5] border border-[#E5E7EB] p-4 flex items-start gap-3">
                <UserCheck className="h-5 w-5 text-[#EF4444] shrink-0 mt-0.5" />
                <div className="text-xs sm:text-sm text-[#697386]">
                  <span className="font-bold text-[#18212F]">Coaching Recommendation: </span>
                  {active.coachRecommendation}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onJoinClick?.()}
                  className="inline-flex items-center gap-2 rounded-xl brand-cta-bg px-6 py-3 text-sm font-bold text-white cursor-pointer"
                >
                  Discuss This Goal at the Club <ArrowRight className="h-4 w-4" />
                </button>
                <Link
                  to="/programs"
                  className="inline-flex items-center gap-2 rounded-xl bg-white border border-[#E5E7EB] px-5 py-3 text-sm font-bold text-[#18212F] hover:border-[#18212F]"
                >
                  Compare All Programs
                </Link>
              </div>
            </div>
          </div>

          {/* Honest Non-Promissory Journey Milestones */}
          <div className="bg-[#FFF9F5] border-t border-[#E5E7EB] px-6 sm:px-8 py-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {active.milestones.map((m, idx) => (
                <div key={m.phase} className="rounded-xl bg-white border border-[#E5E7EB] p-4">
                  <div className="flex items-center justify-between text-xs font-bold text-[#697386] mb-1.5">
                    <span>STAGE 0{idx + 1}</span>
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: active.accent }} />
                  </div>
                  <div className="font-display text-sm font-bold text-[#18212F]">{m.phase}</div>
                  <p className="mt-1 text-xs text-[#697386] leading-relaxed">{m.caption}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-start gap-2 text-[11px] text-[#697386]">
              <Info className="h-3.5 w-3.5 text-[#EF4444] shrink-0 mt-0.5" />
              <p>
                Educational motivational overview only — never a promise of fixed weight loss or muscle gain within a fixed period. Real results depend on consistency, coaching guidance, balanced nutrition, and individual health.
              </p>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
