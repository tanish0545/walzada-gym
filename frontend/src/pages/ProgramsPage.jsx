import { useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Dumbbell, Info, UserCheck } from 'lucide-react';
import SeoHead from '../components/SeoHead';
import { ImageReveal, Reveal, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';
import { useSiteData } from '../context/SiteDataContext';

const WORKOUT_SLUG_MAP = {
  'Chest Day': 'chest-day',
  'Back Day': 'back-day',
  'Shoulder Day': 'shoulder-day',
  'Arm Day': 'arm-day',
  'Leg Day': 'leg-day',
  'Full Body': 'full-body',
};

export default function ProgramsPage() {
  const { openJoinModal } = useOutletContext();
  const { programs } = useSiteData();
  const [selectedSlug, setSelectedSlug] = useState('all');

  const activePrograms = programs.filter((p) => Number(p.is_active) !== 0);
  const visiblePrograms =
    selectedSlug === 'all'
      ? activePrograms
      : activePrograms.filter((p) => p.slug === selectedSlug);

  return (
    <>
      <SeoHead
        title="Fitness Programs"
        description="Structured training tracks at Walzade Health & Fitness Club, Nashik: Weight Management, Muscle Building, Strength Training, General Fitness, Functional Training, Athletic Conditioning, and Beginner Fitness."
      />

      {/* Editorial Header */}
      <section className="bg-[#FFF9F5] border-b border-[#E5E7EB] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <Reveal direction="left" className="lg:col-span-7 space-y-4">
              <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#EF4444]">
                Structured Training Pathways
              </span>
              <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-[#18212F]">
                Fitness Programs Built Around Your Training Pace
              </h1>
              <p className="text-base sm:text-lg text-[#697386] leading-relaxed">
                Explore seven clear training disciplines covering weight management, muscle building, strength foundations, functional movement, and supportive beginner onboarding in Nashik.
              </p>
            </Reveal>

            <ImageReveal className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white aspect-[16/10]">
                <img
                  src="/images/coaching-studio.webp"
                  alt="Functional conditioning floor and coaching setup at Walzade Health & Fitness Club"
                  className="h-full w-full object-cover"
                />
              </div>
            </ImageReveal>
          </div>

          {/* Filter Strip */}
          <div className="mt-8 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedSlug('all')}
              className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-bold border transition-colors cursor-pointer ${
                selectedSlug === 'all'
                  ? 'bg-[#18212F] text-white border-[#18212F]'
                  : 'bg-white text-[#18212F] border-[#E5E7EB] hover:border-[#18212F]'
              }`}
            >
              All 7 Programs
            </button>
            {activePrograms.map((p) => (
              <button
                key={p.slug}
                type="button"
                onClick={() => setSelectedSlug(p.slug)}
                className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-bold border transition-colors cursor-pointer ${
                  selectedSlug === p.slug
                    ? 'bg-[#EF4444] text-white border-[#EF4444]'
                    : 'bg-white text-[#18212F] border-[#E5E7EB] hover:border-[#18212F]'
                }`}
              >
                {p.title}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Disclaimer Distinguishing Education vs Club Coaching */}
      <section className="bg-white pt-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-xl bg-[#F3F4F6] border border-[#E5E7EB] p-4 flex items-start gap-3 text-xs sm:text-sm text-[#697386]">
            <Info className="h-4 w-4 text-[#EF4444] shrink-0 mt-0.5" />
            <p>
              <strong className="text-[#18212F]">Program Structure Disclosure:</strong> Summaries below outline educational training pathways to discuss on the floor. Confirmed club services include facility equipment access, dedicated workout zones, and supervision from our 5 floor coaches and 1 Senior Coach during operating hours.
            </p>
          </div>
        </div>
      </section>

      {/* Program Cards */}
      <section className="py-10 sm:py-14 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
          <StaggerGrid className="space-y-6">
            {visiblePrograms.map((prog, index) => (
              <StaggerItem key={prog.id || prog.slug}>
                <article
                  id={prog.slug}
                  className="rounded-2xl bg-white border border-[#E5E7EB] overflow-hidden shadow-2xs"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                    <div
                      className={`lg:col-span-5 bg-[#F3F4F6] min-h-[240px] ${
                        index % 2 === 1 ? 'lg:order-2' : ''
                      }`}
                    >
                      <img
                        src={prog.image_url || '/images/gym-interior.webp'}
                        alt={prog.title}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>

                    <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-5">
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#EF4444]">
                          {prog.tagline}
                        </span>
                        <h2 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-[#18212F]">
                          {prog.title}
                        </h2>
                        <p className="mt-2.5 text-sm sm:text-base text-[#697386] leading-relaxed">
                          {prog.introduction}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
                        <div className="rounded-xl bg-[#FFF9F5] border border-[#E5E7EB] p-4">
                          <div className="font-bold text-[#18212F] mb-1">Who It Suits</div>
                          <p className="text-[#697386] leading-relaxed">{prog.target_audience}</p>
                        </div>
                        <div className="rounded-xl bg-[#F3F4F6]/70 border border-[#E5E7EB] p-4">
                          <div className="font-bold text-[#18212F] mb-1">Primary Training Focus</div>
                          <p className="text-[#697386] leading-relaxed">{prog.training_focus}</p>
                        </div>
                      </div>

                      <div className="rounded-xl bg-white border border-[#E5E7EB] p-4 flex items-start gap-3">
                        <UserCheck className="h-5 w-5 text-[#319B70] shrink-0 mt-0.5" />
                        <div className="text-xs sm:text-sm text-[#697386]">
                          <strong className="text-[#18212F]">Suggested Coaching Approach: </strong>
                          {prog.coaching_approach}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-4 pt-1 border-t border-[#E5E7EB]">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-bold text-[#697386] flex items-center gap-1">
                            <Dumbbell className="h-3.5 w-3.5 text-[#EF4444]" /> Splits:
                          </span>
                          {(prog.relevant_categories || []).map((catName) => {
                            const targetSlug = WORKOUT_SLUG_MAP[catName];
                            return targetSlug ? (
                              <Link
                                key={catName}
                                to={`/workout-guide/${targetSlug}`}
                                className="rounded-lg bg-[#FFF9F5] border border-[#E5E7EB] px-2.5 py-1 text-xs font-bold text-[#18212F] hover:border-[#EF4444] hover:text-[#DC2626]"
                              >
                                {catName}
                              </Link>
                            ) : (
                              <Link
                                key={catName}
                                to="/equipment"
                                className="rounded-lg bg-[#F3F4F6] border border-[#E5E7EB] px-2.5 py-1 text-xs font-bold text-[#18212F]"
                              >
                                {catName}
                              </Link>
                            );
                          })}
                        </div>

                        <button
                          type="button"
                          onClick={() => openJoinModal(null)}
                          className="inline-flex items-center gap-1.5 rounded-xl brand-cta-bg px-5 py-2.5 text-xs sm:text-sm font-bold text-white cursor-pointer"
                        >
                          Enquire About {prog.title} <ArrowRight className="h-4 w-4" />
                        </button>
                      </div>

                      {prog.educational_note && (
                        <p className="text-[11px] text-[#697386] flex items-center gap-1.5">
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#319B70] shrink-0" />
                          <span>{prog.educational_note}</span>
                        </p>
                      )}
                    </div>
                  </div>
                </article>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>
    </>
  );
}
