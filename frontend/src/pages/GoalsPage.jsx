import { useOutletContext } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import SeoHead from '../components/SeoHead';
import GoalSelector2D from '../components/GoalSelector2D';
import { Reveal } from '../components/MotionPrimitives';

export default function GoalsPage() {
  const { openJoinModal } = useOutletContext();

  return (
    <>
      <SeoHead
        title="Fitness Goal Selector"
        description="Interactive 2D Fitness Goal Selector for Fat Loss, Muscle Gain, and Athletic Fitness at Walzade Health & Fitness Club, Nashik."
      />

      <section className="bg-gradient-to-b from-[#FFF9F5] to-white py-12 sm:py-16 border-b border-[#E5E7EB] overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <Reveal className="max-w-3xl mx-auto">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#E5E7EB] px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#EF4444]">
              <Sparkles className="h-3.5 w-3.5" /> Interactive Fitness Guide
            </span>
            <h1 className="mt-4 font-display text-3xl sm:text-5xl font-extrabold text-[#18212F]">
              Your Fitness. Your Pace. Your Progress.
            </h1>
            <p className="mt-3 text-base sm:text-lg text-[#697386]">
              Select your primary training goal below to see recommended workout categories, Indian nutrition fundamentals, and next steps to discuss with our Nashik coaches.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="py-12 sm:py-16 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <GoalSelector2D onJoinClick={() => openJoinModal(null)} />
        </div>
      </section>
    </>
  );
}
