import { useOutletContext, Link } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  Dumbbell,
  Layers,
  ShieldCheck,
  Sparkles,
  Target,
  UserCheck,
  Users,
  ArrowRight,
  Info,
} from 'lucide-react';
import SeoHead from '../components/SeoHead';
import { Reveal, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';
import { useSiteData } from '../context/SiteDataContext';

const TEAM_STRUCTURE = [
  {
    role: '1 Senior Coach',
    desc: 'Guides training floor quality, workout technique standards, and structured member support.',
    accent: 'text-[#F04438] bg-[#FFF7F2] border-[#F04438]/25',
    icon: Award,
  },
  {
    role: '5 Professional Coaches',
    desc: 'Present across morning and evening hours to assist with exercise selection, posture, and safety.',
    accent: 'text-[#4A90E2] bg-[#F2F7FE] border-[#4A90E2]/30',
    icon: Users,
  },
];

export default function AboutPage() {
  const { openJoinModal } = useOutletContext();
  const { coaches, settings, apiError } = useSiteData();
  const publishedCoaches = coaches.filter((c) => Number(c.is_published) === 1);

  return (
    <>
      <SeoHead
        title="Coaches & Facilities"
        description="Learn about Walzade Health & Fitness Club in Nashik: 5 professional coaches, 1 senior coach, structured gym equipment zones, and fitness programs."
      />

      {/* Intro */}
      <section className="bg-gradient-to-b from-[#FFF9F5] to-white py-12 sm:py-16 border-b border-[#E5E7EB] overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <Reveal direction="left" className="lg:col-span-6 space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#E8EAF0] px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#F04438]">
              <Sparkles className="h-3.5 w-3.5" /> Coaches &amp; Facilities
            </span>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-[#191B24]">
              {settings.business_name}
            </h1>
            <p className="font-display text-lg font-bold text-[#FF7043]">
              {settings.tagline}
            </p>
            <p className="text-base text-[#697386] leading-relaxed">
              Serving members across Nashik, Maharashtra with a well-structured gym floor, dedicated exercise equipment zones, supportive coaching, structured programs, and practical nutrition education.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => openJoinModal(null)}
                className="inline-flex items-center gap-2 rounded-2xl brand-gradient-bg px-6 py-3.5 text-sm font-bold text-white shadow-sm cursor-pointer"
              >
                Enquire Membership
                <ArrowRight className="h-4 w-4" />
              </button>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-2xl bg-white border border-[#E8EAF0] px-6 py-3.5 text-sm font-bold text-[#191B24] hover:border-[#F04438]/40"
              >
                Visit the Club
              </Link>
            </div>
          </Reveal>

          <Reveal direction="right" className="lg:col-span-6">
            <div className="img-zoom-hover overflow-hidden rounded-3xl bg-white border border-[#E8EAF0] shadow-lg aspect-[16/10]">
              <img
                src="/images/gym-interior.webp"
                alt="Bright sunlit workout environment inside Walzade Health & Fitness Club"
                className="h-full w-full object-cover"
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* Facilities & Equipment */}
      <section className="py-14 sm:py-18 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <Reveal direction="left" className="lg:col-span-5">
            <div className="img-zoom-hover overflow-hidden rounded-3xl bg-[#FFF7F2] border border-[#E8EAF0] aspect-[4/3]">
              <img
                src="/images/gym-equipment.webp"
                alt="Modern gym barbells, plates, and training gear"
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
          </Reveal>

          <Reveal direction="right" className="lg:col-span-7 space-y-5">
            <span className="inline-flex rounded-full bg-[#F2F7FE] border border-[#4A90E2]/30 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#2B6CB0]">
              Modern Workout Environment
            </span>
            <h2 className="font-display text-3xl font-extrabold text-[#191B24]">
              Dedicated Equipment &amp; Supportive Atmosphere
            </h2>
            <p className="text-sm sm:text-base text-[#5F6577] leading-relaxed">
              Every zone is organized so beginners feel comfortable learning fundamentals and experienced lifters can train efficiently.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                {
                  icon: Dumbbell,
                  title: 'Available Gym Equipment',
                  text: 'Free weights, adjustable benches, cable machines, racks, and lower-body stations.',
                  box: 'bg-[#FFF7F2] border-[#E8EAF0]',
                },
                {
                  icon: Layers,
                  title: 'Dedicated Exercise Zones',
                  text: 'Stations organized cleanly across Chest, Back, Shoulders, Arms, Legs & Full Body.',
                  box: 'bg-[#F2F7FE] border-[#E8EAF0]',
                },
                {
                  icon: Target,
                  title: '7 Structured Fitness Programs',
                  text: 'Explore tracks spanning weight management, strength, muscle building, and beginner conditioning.',
                  box: 'bg-[#F1FAF4] border-[#E5E7EB]',
                },
                {
                  icon: ShieldCheck,
                  title: 'Clean & Respectful Club',
                  text: 'Clear gym rules, required sports shoes & hand towels, and helpful floor oversight.',
                  box: 'bg-[#FFF9EC] border-[#E8EAF0]',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className={`rounded-2xl border p-4 ${item.box}`}>
                    <Icon className="h-5 w-5 text-[#F04438]" />
                    <h3 className="mt-2 font-display text-sm font-bold text-[#191B24]">{item.title}</h3>
                    <p className="mt-1 text-xs text-[#5F6577] leading-relaxed">{item.text}</p>
                  </div>
                );
              })}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Coaching Team */}
      <section className="py-14 sm:py-18 bg-[#FFF9F5] border-t border-[#E5E7EB] overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <Reveal className="lg:col-span-6 space-y-4">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#E8EAF0] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#F04438]">
                <UserCheck className="h-3.5 w-3.5" /> Coaching Team
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#191B24]">
                5 Professional Coaches &amp; 1 Senior Coach
              </h2>
              <p className="text-sm sm:text-base text-[#5F6577] leading-relaxed">
                Achieve Your Fitness Goals With Expert Guidance. Our floor team includes five professional coaches and one senior coach supporting safe equipment usage and routine consistency.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                {TEAM_STRUCTURE.map((t) => {
                  const Icon = t.icon;
                  return (
                    <div key={t.role} className="rounded-2xl bg-white border border-[#E8EAF0] p-5">
                      <div className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border ${t.accent}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <h3 className="mt-3 font-display text-base font-bold text-[#191B24]">{t.role}</h3>
                      <p className="mt-1 text-xs text-[#5F6577] leading-relaxed">{t.desc}</p>
                    </div>
                  );
                })}
              </div>
            </Reveal>

            <Reveal delay={0.08} className="lg:col-span-6">
              <div className="img-zoom-hover overflow-hidden rounded-3xl bg-white border border-[#E8EAF0] shadow-sm aspect-[16/10]">
                <img
                  src="/images/coaching-studio.webp"
                  alt="Personal coaching turf and functional assessment studio"
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
            </Reveal>
          </div>

          {publishedCoaches.length > 0 ? (
            <div>
              <h3 className="font-display text-2xl font-bold text-[#191B24] mb-6">
                Club Coaches
              </h3>
              <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {publishedCoaches.map((coach) => (
                  <StaggerItem key={coach.id}>
                    <div className="h-full rounded-3xl bg-white border border-[#E8EAF0] overflow-hidden shadow-xs flex flex-col">
                      <div className="aspect-[4/3] bg-[#FFF7F2] flex items-center justify-center overflow-hidden border-b border-[#E8EAF0]">
                        {coach.photo_url ? (
                          <img
                            src={coach.photo_url}
                            alt={`${coach.name} — ${coach.designation}`}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex flex-col items-center justify-center text-[#5F6577] p-6 text-center">
                            <UserCheck className="h-12 w-12 text-[#F04438]/60" />
                            <span className="mt-2 text-xs font-medium">Club Coach</span>
                          </div>
                        )}
                      </div>
                      <div className="p-6 space-y-2 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-[#FFF7F2] border border-[#F04438]/25 px-3 py-0.5 text-[11px] font-bold text-[#F04438]">
                            {coach.designation}
                          </span>
                          {Number(coach.is_senior) === 1 && (
                            <span className="rounded-full bg-[#FFF9EC] border border-[#FFB547]/40 px-2.5 py-0.5 text-[11px] font-bold text-[#B7791F]">
                              Senior Coach
                            </span>
                          )}
                        </div>
                        <h4 className="font-display text-xl font-bold text-[#191B24]">
                          {coach.name}
                        </h4>
                        {coach.experience && (
                          <p className="text-xs font-semibold text-[#4A90E2]">
                            Experience: {coach.experience}
                          </p>
                        )}
                        {coach.specialization && (
                          <p className="text-xs font-medium text-[#191B24]">
                            Specialization: {coach.specialization}
                          </p>
                        )}
                        <p className="text-sm text-[#5F6577] leading-relaxed pt-1">
                          {coach.bio}
                        </p>
                      </div>
                    </div>
                  </StaggerItem>
                ))}
              </StaggerGrid>
            </div>
          ) : (
            <div className="rounded-3xl bg-white border border-[#E8EAF0] p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#F2F7FE] border border-[#4A90E2]/30 text-[#4A90E2]">
                <Info className="h-6 w-6" />
              </div>
              <div className="flex-1">
                <h3 className="font-display text-lg font-bold text-[#191B24]">
                  {apiError
                    ? 'Unable to Load Individual Coach Profiles'
                    : 'Individual Coach Profiles Pending Client Confirmation'}
                </h3>
                <p className="mt-1 text-sm text-[#5F6577] leading-relaxed">
                  {apiError
                    ? 'Our club operates with 5 professional coaches and 1 senior coach. Live staff profile details could not be loaded from the server right now.'
                    : 'Our club has 5 professional coaches and 1 senior coach. Verified names, experience details, and genuine staff photos will be published from the admin panel once supplied—we never invent coach credentials or use generated portraits as staff.'}
                </p>
              </div>
              <Link
                to="/contact"
                className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-[#FFF7F2] border border-[#F04438]/25 px-4 py-2.5 text-xs font-bold text-[#F04438]"
              >
                <CheckCircle2 className="h-4 w-4" />
                Visit &amp; Meet Our Team
              </Link>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
