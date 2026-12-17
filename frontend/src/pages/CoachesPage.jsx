import { Link, useOutletContext } from 'react-router-dom';
import { ArrowRight, Award, Info, ShieldCheck, UserCheck, Users } from 'lucide-react';
import SeoHead from '../components/SeoHead';
import { ImageReveal, Reveal, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';
import { useSiteData } from '../context/SiteDataContext';

const TEAM_ROLES = [
  {
    title: '1 Senior Coach',
    desc: 'Oversees gym floor standards, technique safety checks, progression planning, and mentoring across workout categories.',
    icon: Award,
    accent: '#EF4444',
  },
  {
    title: '5 Professional Coaches',
    desc: 'Stationed across morning and evening batches to assist with exercise selection, equipment setup, warm-ups, and clean posture.',
    icon: Users,
    accent: '#319B70',
  },
];

const PLACEHOLDER_COACH_SLOTS = [
  'Senior Coach Profile Slot',
  'Floor Coach Slot 01',
  'Floor Coach Slot 02',
  'Floor Coach Slot 03',
  'Floor Coach Slot 04',
  'Floor Coach Slot 05',
];

export default function CoachesPage() {
  const { openJoinModal } = useOutletContext();
  const { coaches, settings, loading, apiError } = useSiteData();
  const publishedCoaches = coaches.filter((c) => Number(c.is_published) === 1);

  return (
    <>
      <SeoHead
        title="Trainers & Coaching"
        description="Get guidance from experienced coaches at Walzade Health & Fitness Club, Nashik: 5 professional floor coaches and 1 senior coach."
      />

      {/* Editorial Header */}
      <section className="bg-[#FFF9F5] border-b border-[#E5E7EB] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <Reveal direction="left" className="lg:col-span-6 space-y-5">
            <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#EF4444]">
              Coaching Leadership &amp; Support
            </span>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-[#18212F]">
              Get Guidance From Experienced Coaches
            </h1>
            <p className="text-base sm:text-lg text-[#697386] leading-relaxed">
              {settings.business_name} brings together <strong className="text-[#18212F]">5 professional floor coaches and 1 senior coach</strong> across our Monday to Saturday morning and evening batches in Nashik.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => openJoinModal(null)}
                className="inline-flex items-center gap-2 rounded-xl brand-cta-bg px-6 py-3.5 text-sm font-bold text-white cursor-pointer"
              >
                Enquire for Membership <ArrowRight className="h-4 w-4" />
              </button>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-xl bg-white border border-[#E5E7EB] px-5 py-3.5 text-sm font-bold text-[#18212F] hover:border-[#18212F]"
              >
                Meet Coaches in Person
              </Link>
            </div>
          </Reveal>

          <ImageReveal className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white aspect-[16/10] shadow-md">
              <img
                src="/images/equip-cable-station.webp"
                alt="Trainer demonstrating controlled cable crossover posture on the gym floor"
                className="h-full w-full object-cover"
              />
            </div>
          </ImageReveal>
        </div>
      </section>

      {/* Coaching Team Structure */}
      <section className="py-12 sm:py-16 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {TEAM_ROLES.map((item) => {
              const Icon = item.icon;
              return (
                <StaggerItem key={item.title}>
                  <div className="h-full rounded-2xl p-6 sm:p-8 editorial-card space-y-3">
                    <div
                      className="flex h-12 w-12 items-center justify-center rounded-xl text-white"
                      style={{ backgroundColor: item.accent }}
                    >
                      <Icon className="h-6 w-6" />
                    </div>
                    <h2 className="font-display text-2xl font-bold text-[#18212F]">
                      {item.title}
                    </h2>
                    <p className="text-sm sm:text-base text-[#697386] leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerGrid>

          {/* Individual Coach Profiles */}
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#319B70]">
                  Trainer Profiles
                </span>
                <h2 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-[#18212F]">
                  Club Coaching Roster
                </h2>
              </div>
              <span className="text-xs font-semibold text-[#697386]">
                Manageable directly in Admin Dashboard
              </span>
            </div>

            {loading ? (
              <div className="rounded-2xl bg-[#FFF9F5] border border-[#E5E7EB] p-8 text-center text-sm text-[#697386]">
                Loading coaching profiles...
              </div>
            ) : publishedCoaches.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {publishedCoaches.map((coach) => (
                  <article key={coach.id} className="rounded-2xl overflow-hidden editorial-card flex flex-col">
                    <div className="aspect-[4/3] bg-[#F3F4F6] overflow-hidden">
                      {coach.photo_url ? (
                        <img
                          src={coach.photo_url}
                          alt={coach.name}
                          loading="lazy"
                          className="h-full w-full object-cover object-top"
                        />
                      ) : (
                        <div className="h-full w-full flex flex-col items-center justify-center bg-[#FFF9F5] text-[#697386]">
                          <UserCheck className="h-10 w-10 text-[#EF4444]" />
                          <span className="mt-2 text-xs font-semibold">Photograph Editable</span>
                        </div>
                      )}
                    </div>
                    <div className="p-6 space-y-2.5 flex-1">
                      <span
                        className={`inline-flex rounded-md px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${
                          Number(coach.is_senior) === 1
                            ? 'bg-[#EF4444] text-white'
                            : 'bg-[#F3F4F6] text-[#18212F]'
                        }`}
                      >
                        {coach.designation}
                      </span>
                      <h3 className="font-display text-xl font-bold text-[#18212F]">
                        {coach.name}
                      </h3>
                      {coach.experience && (
                        <p className="text-xs font-semibold text-[#319B70]">
                          Experience: {coach.experience}
                        </p>
                      )}
                      {coach.specialization && (
                        <p className="text-xs font-semibold text-[#697386]">
                          Focus: {coach.specialization}
                        </p>
                      )}
                      {coach.bio && (
                        <p className="text-sm text-[#697386] leading-relaxed pt-1">{coach.bio}</p>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="space-y-6">
                <div className="rounded-2xl bg-[#FFF9F5] border border-[#E5E7EB] p-6 sm:p-8 flex items-start gap-4">
                  <Info className="h-6 w-6 text-[#EF4444] shrink-0 mt-0.5" />
                  <div className="space-y-2">
                    <h3 className="font-display text-lg sm:text-xl font-bold text-[#18212F]">
                      {apiError
                        ? 'Unable to Load Published Coach Profiles'
                        : 'Individual Coach Names, Photos & Credentials Pending Confirmation'}
                    </h3>
                    <p className="text-sm text-[#697386] leading-relaxed max-w-3xl">
                      {apiError
                        ? 'Database connection is unavailable right now. Confirmed club coaching coverage includes 5 professional coaches and 1 senior coach.'
                        : 'To preserve 100% accuracy, no coach names, credentials, years of experience, or generated portraits are fabricated here. Club administrators can add verified names, photographs, specializations, and biographies directly in the Admin Dashboard.'}
                    </p>
                  </div>
                </div>

                {/* Structured Editable Slots Preview */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {PLACEHOLDER_COACH_SLOTS.map((slot, idx) => (
                    <div
                      key={slot}
                      className="rounded-2xl bg-white border border-dashed border-[#D1D5DB] p-6 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`rounded-md px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${
                            idx === 0
                              ? 'bg-[#EF4444]/10 text-[#DC2626]'
                              : 'bg-[#F3F4F6] text-[#697386]'
                          }`}
                        >
                          {idx === 0 ? 'Senior Coach' : 'Professional Coach'}
                        </span>
                        <ShieldCheck className="h-4 w-4 text-[#319B70]" />
                      </div>
                      <div className="font-display text-lg font-bold text-[#18212F]">{slot}</div>
                      <p className="text-xs text-[#697386] leading-relaxed">
                        Editable slot ready for verified coach photograph, experience summary, training specialization, and biography.
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
