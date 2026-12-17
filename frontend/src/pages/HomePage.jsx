import { Link, useOutletContext } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  Check,
  Clock,
  Dumbbell,
  Info,
  MapPin,
  Phone,
  PlayCircle,
  Sparkles,
  Users,
} from 'lucide-react';
import SeoHead from '../components/SeoHead';
import AnatomyDiagram2D from '../components/AnatomyDiagram2D';
import GoalSelector2D from '../components/GoalSelector2D';
import {
  AnimatedCounter,
  ImageReveal,
  Reveal,
  StaggerGrid,
  StaggerItem,
} from '../components/MotionPrimitives';
import { useSiteData } from '../context/SiteDataContext';
import { resolveAssetUrl } from '../services/api';
import { calculateMonthlyEquivalent, formatINR } from '../data/brandDefaults';

export default function HomePage() {
  const { openJoinModal } = useOutletContext();
  const {
    settings,
    plans,
    programs,
    equipmentCategories,
    workoutCategories,
    supplements,
    galleryPhotos,
    videos,
  } = useSiteData();
  const reduced = useReducedMotion();

  const activePlans = plans.filter((p) => Number(p.is_active) !== 0);
  const activePrograms = programs.filter((p) => Number(p.is_active) !== 0);
  const activeEquipCats = equipmentCategories.filter((c) => Number(c.is_active) !== 0);
  const publishedSupplements = supplements.filter((s) => Number(s.is_published) !== 0).slice(0, 6);
  const publishedGallery = galleryPhotos.filter((g) => Number(g.is_published) !== 0).slice(0, 4);
  const publishedVideos = videos.filter((v) => Number(v.is_published) === 1 && v.video_url);

  const displayAddress =
    Number(settings.address_confirmed) === 1 && settings.full_address
      ? settings.full_address
      : `${settings.business_name}, Nashik, Maharashtra`;

  const heroPhoto =
    resolveAssetUrl(settings.hero_image_url) || '/images/hero-interior-split.webp';

  return (
    <>
      <SeoHead
        title="Home"
        description="Walzade Health & Fitness Club in Nashik, Maharashtra. Train Stronger. Live Healthier with modern equipment, 5 professional coaches + 1 senior coach, fitness programs, and workout & nutrition guidance."
      />

      {/* 1. PREMIUM GYM INTERIOR SPLIT HERO (OPTION 2) */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#FFFFFF] via-[#FFFFFF] to-[#FFF9F5] pt-8 pb-12 sm:pt-12 sm:pb-16 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-[48fr_52fr] gap-8 md:gap-10 lg:gap-12 items-center">
            {/* LEFT SIDE (~48%): Editorial Copy & Indicators */}
            <div className="space-y-6">
              {/* Location Label Fades In */}
              <motion.div
                initial={reduced ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.45, delay: 0.05 }}
                className="inline-flex items-center gap-2 rounded-full bg-[#FFF9F5] border border-[#E5E7EB] px-4 py-1.5"
              >
                <MapPin className="h-3.5 w-3.5 text-[#EF4444]" />
                <span className="text-xs font-bold tracking-wide text-[#18212F]">
                  Nashik, Maharashtra
                </span>
                <span className="h-1 w-1 rounded-full bg-[#319B70]" />
                <span className="text-xs font-medium text-[#697386]">
                  {settings.working_days}
                </span>
              </motion.div>

              {/* Main Editorial Heading Enters From Left */}
              <motion.h1
                initial={reduced ? false : { opacity: 0, x: -32 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.62, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
                className="font-display text-4xl sm:text-5xl lg:text-[52px] xl:text-[60px] font-extrabold leading-[1.03] tracking-tight text-[#18212F]"
              >
                TRAIN STRONGER.
                <span className="block mt-1.5 text-[#EF4444]">
                  LIVE HEALTHIER.
                </span>
              </motion.h1>

              {/* Supporting Copy Appears With Slight Delay */}
              <motion.p
                initial={reduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.52, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="text-base sm:text-lg text-[#697386] leading-relaxed max-w-xl"
              >
                Your fitness journey deserves the right environment, expert guidance and the motivation to keep going. Find your strength at{' '}
                <span className="font-semibold text-[#18212F]">Walzade Health &amp; Fitness Club</span>.
              </motion.p>

              {/* Subtle Animated CTA Buttons */}
              <motion.div
                initial={reduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.48, delay: 0.34, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3.5 pt-1"
              >
                <motion.div whileHover={reduced ? undefined : { y: -2 }} whileTap={reduced ? undefined : { scale: 0.99 }}>
                  <Link
                    to="/membership"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl brand-cta-bg px-7 py-3.5 text-sm font-bold text-white shadow-sm"
                  >
                    Explore Memberships
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </motion.div>

                <motion.div whileHover={reduced ? undefined : { y: -2 }} whileTap={reduced ? undefined : { scale: 0.99 }}>
                  <Link
                    to="/equipment"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-white border border-[#E5E7EB] px-7 py-3.5 text-sm font-bold text-[#18212F] hover:border-[#18212F] transition-colors"
                  >
                    Discover Our Gym
                  </Link>
                </motion.div>
              </motion.div>

              {/* Compact Business Information Indicators */}
              <motion.div
                initial={reduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.48, delay: 0.42, ease: [0.22, 1, 0.36, 1] }}
                className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 max-w-lg text-xs"
              >
                <div className="flex items-center gap-2 rounded-xl bg-[#FFF9F5] border border-[#E5E7EB] px-3.5 py-2.5">
                  <Clock className="h-4 w-4 text-[#EF4444] shrink-0" />
                  <span className="text-[#697386]">
                    <strong className="text-[#18212F]">Morning:</strong> {settings.morning_hours}
                  </span>
                </div>
                <div className="flex items-center gap-2 rounded-xl bg-[#FFF9F5] border border-[#E5E7EB] px-3.5 py-2.5">
                  <Clock className="h-4 w-4 text-[#319B70] shrink-0" />
                  <span className="text-[#697386]">
                    <strong className="text-[#18212F]">Evening:</strong> {settings.evening_hours}
                  </span>
                </div>
              </motion.div>
            </div>

            {/* RIGHT SIDE (~52%): Unobstructed Gym Interior With Asymmetrical Diagonal Mask */}
            <div className="relative">
              <div
                aria-hidden="true"
                className="hidden md:block absolute -inset-y-2.5 -left-3 right-3 bg-[#FFF9F5] border border-[#E5E7EB] rounded-r-3xl [clip-path:polygon(10%_0,100%_0,100%_100%,0%_100%)]"
              />
              <motion.div
                initial={reduced ? false : { opacity: 0, clipPath: 'inset(0% 0% 0% 100%)' }}
                animate={{ opacity: 1, clipPath: 'inset(0% 0% 0% 0%)' }}
                transition={{ duration: 0.82, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
                className="relative overflow-hidden rounded-2xl md:rounded-l-none md:rounded-r-3xl md:[clip-path:polygon(11%_0,100%_0,100%_100%,0%_100%)] border border-[#E5E7EB] bg-[#F3F4F6] shadow-xl shadow-[#18212F]/8 aspect-[4/3] md:aspect-auto md:h-[430px] lg:h-[500px] xl:h-[520px]"
              >
                <motion.img
                  src={heroPhoto}
                  alt="Modern commercial sunlit gym interior featuring dumbbell racks, benches, strength machines, and cardio equipment at Walzade Health & Fitness Club"
                  whileHover={reduced ? undefined : { scale: 1.04 }}
                  transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full w-full object-cover object-center"
                />
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FACILITIES INFORMATION STRIP (Fades Upward) */}
      <section className="border-y border-[#E5E7EB] bg-[#FFF9F5]">
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6"
        >
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white border border-[#E5E7EB] text-[#EF4444]">
                <Users className="h-5 w-5" />
              </div>
              <div>
                <div className="font-display text-base font-extrabold text-[#18212F]">
                  <AnimatedCounter value={5} /> Floor Coaches
                </div>
                <div className="text-xs text-[#697386]">Dedicated supervision</div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white border border-[#E5E7EB] text-[#FF8A50]">
                <Award className="h-5 w-5" />
              </div>
              <div>
                <div className="font-display text-base font-extrabold text-[#18212F]">
                  <AnimatedCounter value={1} /> Senior Coach
                </div>
                <div className="text-xs text-[#697386]">Technique leadership</div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white border border-[#E5E7EB] text-[#18212F]">
                <Dumbbell className="h-5 w-5" />
              </div>
              <div>
                <div className="font-display text-base font-extrabold text-[#18212F]">
                  Modern Equipment
                </div>
                <div className="text-xs text-[#697386]">Category training zones</div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white border border-[#E5E7EB] text-[#319B70]">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <div className="font-display text-base font-extrabold text-[#18212F]">
                  Morning &amp; Evening
                </div>
                <div className="text-xs text-[#697386]">Extended up to 10 PM</div>
              </div>
            </div>

            <div className="col-span-2 sm:col-span-1 flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white border border-[#E5E7EB] text-[#EF4444]">
                <MapPin className="h-5 w-5" />
              </div>
              <div>
                <div className="font-display text-base font-extrabold text-[#18212F]">
                  Nashik Club
                </div>
                <div className="text-xs text-[#697386]">Maharashtra, India</div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* 3. ABOUT THE CLUB & ENVIRONMENT */}
      <section className="overflow-hidden py-16 sm:py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <ImageReveal className="lg:col-span-6">
            <div className="img-editorial-zoom overflow-hidden rounded-2xl border border-[#E5E7EB] bg-[#F3F4F6] aspect-[16/10]">
              <img
                src="/images/gym-interior.webp"
                alt="Bright modern training floor with strength machines and free weights"
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
          </ImageReveal>

          <Reveal direction="right" className="lg:col-span-6 space-y-5">
            <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#EF4444]">
              About the Club
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#18212F] leading-tight">
              A Disciplined, Welcoming Training Space Built for Every Fitness Level
            </h2>
            <p className="text-base text-[#697386] leading-relaxed">
              At Walzade Health &amp; Fitness Club in Nashik, our focus stays squarely on what produces lasting results: organized exercise stations, clean training posture, supportive supervision across morning and evening batches, and straightforward nutrition literacy.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {[
                'Dedicated stations for every muscle split',
                'Supervision from 5 floor coaches + 1 Senior Coach',
                'Beginner-friendly onboarding without pressure',
                'Open Mon–Sat with evening extension up to 10 PM',
              ].map((line) => (
                <div key={line} className="flex items-start gap-2 text-sm text-[#18212F]">
                  <Check className="h-4 w-4 text-[#319B70] shrink-0 mt-0.5" />
                  <span>{line}</span>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/about"
                className="inline-flex items-center gap-2 rounded-xl bg-[#18212F] px-5 py-3 text-sm font-bold text-white hover:bg-[#18212F]/90 transition-colors"
              >
                About Our Club <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/coaches"
                className="inline-flex items-center gap-2 rounded-xl bg-white border border-[#E5E7EB] px-5 py-3 text-sm font-bold text-[#18212F] hover:border-[#18212F] transition-colors"
              >
                Coaching Team
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 4. GYM EQUIPMENT & FACILITIES GALLERY PREVIEW */}
      <section className="overflow-hidden py-16 sm:py-20 bg-[#FFF9F5] border-y border-[#E5E7EB]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <Reveal direction="left" className="max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#EF4444]">
                Gym Equipment &amp; Facilities
              </span>
              <h2 className="mt-1.5 font-display text-3xl sm:text-4xl font-extrabold text-[#18212F]">
                Organized Stations Across Strength, Free Weights &amp; Cardio
              </h2>
            </Reveal>
            <Reveal direction="right">
              <Link
                to="/equipment"
                className="inline-flex items-center gap-2 rounded-xl bg-white border border-[#E5E7EB] px-5 py-3 text-sm font-bold text-[#18212F] hover:border-[#EF4444] transition-colors"
              >
                Explore Equipment Directory <ArrowRight className="h-4 w-4 text-[#EF4444]" />
              </Link>
            </Reveal>
          </div>

          <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeEquipCats.map((cat) => (
              <StaggerItem key={cat.id || cat.slug}>
                <Link
                  to={`/equipment?category=${cat.slug}`}
                  className="group block h-full rounded-2xl overflow-hidden editorial-card"
                >
                  <div className="img-editorial-zoom aspect-[16/10] bg-[#F3F4F6] overflow-hidden relative">
                    <img
                      src={cat.image_url || '/images/gym-equipment.webp'}
                      alt={cat.name}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute top-3 left-3 rounded-lg bg-white/95 px-2.5 py-1 text-[11px] font-bold text-[#18212F] shadow-2xs">
                      {(cat.items || []).length} Category Stations
                    </span>
                  </div>
                  <div className="p-5 sm:p-6">
                    <h3 className="font-display text-xl font-bold text-[#18212F] group-hover:text-[#EF4444] transition-colors">
                      {cat.name}
                    </h3>
                    <p className="mt-1 text-xs font-semibold text-[#697386]">{cat.subtitle}</p>
                    <p className="mt-2.5 text-sm text-[#697386] line-clamp-2 leading-relaxed">
                      {cat.description}
                    </p>
                  </div>
                </Link>
              </StaggerItem>
            ))}
          </StaggerGrid>

          <div className="mt-6 flex items-start gap-2.5 rounded-xl bg-white border border-[#E5E7EB] px-4 py-3 text-xs text-[#697386]">
            <Info className="h-4 w-4 text-[#EF4444] shrink-0 mt-0.5" />
            <span>
              Walzade Health &amp; Fitness Club provides dedicated equipment across exercise categories. Individual machine items shown serve as editable category examples pending final client confirmation.
            </span>
          </div>
        </div>
      </section>

      {/* 5. TRANSPARENT MEMBERSHIP PLANS */}
      <section className="overflow-hidden py-16 sm:py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <Reveal direction="left" className="max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#EF4444]">
                Confirmed Club Pricing
              </span>
              <h2 className="mt-1.5 font-display text-3xl sm:text-4xl font-extrabold text-[#18212F]">
                Simple, Transparent Membership Durations
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#697386]">
                Select any plan to register a club enquiry or schedule a facility visit in Nashik. No online charge or hidden conditions.
              </p>
            </Reveal>
            <Reveal direction="right">
              <Link
                to="/membership"
                className="inline-flex items-center gap-2 text-sm font-bold text-[#DC2626] hover:underline"
              >
                Full Plan Comparison <ArrowRight className="h-4 w-4" />
              </Link>
            </Reveal>
          </div>

          <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
            {activePlans.map((plan) => {
              const monthlyEq = calculateMonthlyEquivalent(plan.price_inr, plan.duration_months);
              const featured = Number(plan.is_featured) === 1;

              return (
                <StaggerItem key={plan.id || plan.slug}>
                  <div
                    className={`h-full rounded-2xl p-6 flex flex-col justify-between transition-all ${
                      featured
                        ? 'bg-[#FFF9F5] border-2 border-[#EF4444] shadow-lg shadow-[#EF4444]/8'
                        : 'editorial-card'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`rounded-lg px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider ${
                            featured
                              ? 'bg-[#EF4444] text-white'
                              : 'bg-[#F3F4F6] text-[#18212F]'
                          }`}
                        >
                          {plan.duration_label}
                        </span>
                        {featured && (
                          <span className="text-[11px] font-bold uppercase tracking-wider text-[#DC2626]">
                            Full Year
                          </span>
                        )}
                      </div>

                      <h3 className="mt-4 font-display text-xl font-bold text-[#18212F]">
                        {plan.name}
                      </h3>

                      <div className="mt-3 flex items-baseline gap-2">
                        <span className="font-display text-3xl sm:text-4xl font-extrabold text-[#18212F]">
                          {formatINR(plan.price_inr)}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-[#697386] mt-0.5">
                        ≈ {formatINR(monthlyEq)} / month
                      </p>

                      <p className="mt-3 text-sm text-[#697386] leading-relaxed">
                        {plan.subtitle}
                      </p>

                      <ul className="mt-4 pt-4 border-t border-[#E5E7EB] space-y-2 text-xs text-[#18212F]">
                        {(plan.features || []).slice(0, 3).map((feat) => (
                          <li key={feat} className="flex items-start gap-2">
                            <Check className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[#319B70]" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      type="button"
                      onClick={() => openJoinModal(plan)}
                      className={`mt-6 w-full rounded-xl py-3 text-sm font-bold transition-all cursor-pointer ${
                        featured
                          ? 'brand-cta-bg text-white shadow-xs'
                          : 'bg-[#18212F] text-white hover:bg-[#EF4444]'
                      }`}
                    >
                      Enquire {plan.duration_label}
                    </button>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        </div>
      </section>

      {/* 6. FITNESS PROGRAMS TRACKS */}
      <section className="overflow-hidden py-16 sm:py-20 bg-[#F3F4F6]/65 border-y border-[#E5E7EB]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <Reveal direction="left" className="max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#EF4444]">
                Structured Training Paths
              </span>
              <h2 className="mt-1.5 font-display text-3xl sm:text-4xl font-extrabold text-[#18212F]">
                Fitness Programs for Diverse Objectives
              </h2>
            </Reveal>
            <Reveal direction="right">
              <Link
                to="/programs"
                className="inline-flex items-center gap-2 rounded-xl bg-white border border-[#E5E7EB] px-5 py-3 text-sm font-bold text-[#18212F] hover:border-[#18212F]"
              >
                View All 7 Programs <ArrowRight className="h-4 w-4 text-[#EF4444]" />
              </Link>
            </Reveal>
          </div>

          <div className="flex gap-5 overflow-x-auto pb-4 snap-x hide-scrollbar">
            {activePrograms.map((prog) => (
              <Link
                key={prog.id || prog.slug}
                to={`/programs#${prog.slug}`}
                className="snap-start shrink-0 w-[290px] sm:w-[320px] rounded-2xl overflow-hidden editorial-card flex flex-col justify-between"
              >
                <div>
                  <div className="img-editorial-zoom aspect-[16/10] bg-white overflow-hidden">
                    <img
                      src={prog.image_url || '/images/gym-interior.webp'}
                      alt={prog.title}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="p-5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#EF4444]">
                      Training Focus
                    </span>
                    <h3 className="mt-1 font-display text-lg font-bold text-[#18212F]">
                      {prog.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-[#697386] line-clamp-3 leading-relaxed">
                      {prog.introduction}
                    </p>
                  </div>
                </div>
                <div className="px-5 pb-5 flex flex-wrap gap-1.5">
                  {(prog.relevant_categories || []).slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md bg-[#FFF9F5] border border-[#E5E7EB] px-2.5 py-0.5 text-[11px] font-semibold text-[#18212F]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 7. SIX WORKOUT SPLITS & ANATOMY PREVIEW */}
      <section className="overflow-hidden py-16 sm:py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <Reveal direction="left" className="max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#319B70]">
                Complete Workout Guide
              </span>
              <h2 className="mt-1.5 font-display text-3xl sm:text-4xl font-extrabold text-[#18212F]">
                Six Exercise Categories with Posture &amp; Technique Cues
              </h2>
            </Reveal>
            <Reveal direction="right">
              <Link
                to="/workout-guide"
                className="inline-flex items-center gap-2 rounded-xl brand-cta-bg px-5 py-3 text-sm font-bold text-white"
              >
                Open Full Workout Guide <ArrowRight className="h-4 w-4" />
              </Link>
            </Reveal>
          </div>

          <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {workoutCategories.map((cat) => (
              <StaggerItem key={cat.slug}>
                <Link
                  to={`/workout-guide/${cat.slug}`}
                  className="group block h-full rounded-2xl p-5 editorial-card flex flex-col justify-between"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-24 h-28 shrink-0">
                      <AnatomyDiagram2D categorySlug={cat.slug} compact />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display text-lg font-extrabold text-[#18212F] group-hover:text-[#EF4444] transition-colors">
                          {cat.name}
                        </h3>
                        <span className="text-[11px] font-bold text-[#697386]">
                          {(cat.exercises || []).length} moves
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-[#697386] mt-0.5">{cat.subtitle}</p>
                      <p className="mt-2 text-xs text-[#697386] line-clamp-2 leading-relaxed">
                        {cat.description}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-1">
                        {(cat.exercises || []).slice(0, 3).map((ex) => (
                          <span
                            key={ex.slug || ex.name}
                            className="rounded-md bg-[#F3F4F6] px-2 py-0.5 text-[10px] font-semibold text-[#18212F]"
                          >
                            {ex.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </Link>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* 8. SPORTS NUTRITION, SUPPLEMENTS & INDIAN FOOD SHOWCASE */}
      <section className="overflow-hidden py-16 sm:py-20 bg-[#FFF9F5] border-y border-[#E5E7EB]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <Reveal direction="left" className="max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#319B70]">
                Sports Nutrition &amp; Indian Food Education
              </span>
              <h2 className="mt-1.5 font-display text-3xl sm:text-4xl font-extrabold text-[#18212F]">
                Supplement Knowledge Alongside Everyday Indian Meals
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#697386]">
                Educational nutrition breakdown covering Whey Protein, Whey Isolate, Creatine, Pre-workout awareness, and real Indian Paneer, Dal, Curd, Sprouts, Eggs &amp; Chicken meals.
              </p>
            </Reveal>
            <Reveal direction="right">
              <Link
                to="/nutrition"
                className="inline-flex items-center gap-2 rounded-xl bg-[#18212F] px-5 py-3 text-sm font-bold text-white"
              >
                Explore Nutrition &amp; Supplements <ArrowRight className="h-4 w-4" />
              </Link>
            </Reveal>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Sports Supplements Informational Shelf */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {publishedSupplements.slice(0, 4).map((item) => (
                <div key={item.id || item.slug} className="rounded-2xl overflow-hidden editorial-card flex flex-col">
                  <div className="img-editorial-zoom aspect-[16/10] bg-white overflow-hidden">
                    <img
                      src={item.image_url || '/images/nutrition-supplements.webp'}
                      alt={item.name}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#EF4444]">
                        {item.category}
                      </span>
                      <h3 className="mt-0.5 font-display text-base font-bold text-[#18212F]">
                        {item.name}
                      </h3>
                      <p className="mt-1 text-xs text-[#697386] line-clamp-2">
                        {item.general_purpose}
                      </p>
                    </div>
                    <span className="mt-2.5 text-[10px] font-semibold text-[#697386]">
                      Informational overview only · Not an online store
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Indian Nutrition Feature Card */}
            <div className="lg:col-span-5 rounded-2xl overflow-hidden bg-white border border-[#E5E7EB] flex flex-col justify-between">
              <div className="img-editorial-zoom aspect-[16/10] bg-[#F3F4F6] overflow-hidden">
                <img
                  src="/images/food-indian-thali.webp"
                  alt="Indian home-cooked thali featuring paneer, dal, roti, and curd"
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-6 space-y-4">
                <span className="text-xs font-bold uppercase tracking-wider text-[#319B70]">
                  Indian Food Staples
                </span>
                <h3 className="font-display text-2xl font-extrabold text-[#18212F]">
                  Real Home Kitchen Nutrition
                </h3>
                <p className="text-sm text-[#697386] leading-relaxed">
                  Combine Paneer, Dal, Curd, Milk, Sprouts, Chana, Soy &amp; Peanuts—plus Eggs, Chicken &amp; Fish for non-vegetarians—with sensible Rice, Roti, Oats, Fruits &amp; Vegetables.
                </p>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <div className="overflow-hidden rounded-xl border border-[#E5E7EB] aspect-[16/10]">
                    <img
                      src="/images/food-chicken-veggies.webp"
                      alt="Grilled chicken and sautéed vegetables recovery plate"
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="overflow-hidden rounded-xl border border-[#E5E7EB] aspect-[16/10]">
                    <img
                      src="/images/food-sprouts-chana.webp"
                      alt="Moong and chana sprouts nutrition snack plate"
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
                <Link
                  to="/nutrition"
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-[#DC2626] hover:underline"
                >
                  Open Indian Food &amp; Supplement Guide <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 9. FITNESS GOAL JOURNEY SELECTOR */}
      <section className="overflow-hidden py-16 sm:py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="text-center max-w-3xl mx-auto mb-10">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#EF4444]">
              <Sparkles className="h-3.5 w-3.5" /> Interactive Training Roadmap
            </span>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold text-[#18212F]">
              Align Your Goal, Workouts &amp; Nutrition
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#697386]">
              Choose your current priority to inspect suitable workout splits, Indian meal tips, and realistic habit stages to discuss with a coach.
            </p>
          </Reveal>

          <GoalSelector2D onJoinClick={() => openJoinModal(null)} />
        </div>
      </section>

      {/* 10. COACHING STRUCTURE, MEDIA GALLERY & FINAL CLUB CTA */}
      <section className="overflow-hidden py-16 sm:py-20 bg-[#F3F4F6]/60 border-t border-[#E5E7EB]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-14">
          {/* Coaches Structure Banner */}
          <div className="rounded-2xl bg-white border border-[#E5E7EB] overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
              <div className="lg:col-span-6 p-6 sm:p-10 space-y-5">
                <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#EF4444]">
                  Trainers &amp; Coaching
                </span>
                <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#18212F]">
                  Get Guidance From Experienced Coaches
                </h2>
                <p className="text-sm sm:text-base text-[#697386] leading-relaxed">
                  Members at Walzade Health &amp; Fitness Club train under <strong className="text-[#18212F]">5 professional coaches and 1 senior coach</strong> across both morning and evening sessions—helping you choose safe weights, learn posture, and progress steadily.
                </p>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => openJoinModal(null)}
                    className="inline-flex items-center gap-2 rounded-xl brand-cta-bg px-6 py-3 text-sm font-bold text-white cursor-pointer"
                  >
                    Enquire for Membership <ArrowRight className="h-4 w-4" />
                  </button>
                  <Link
                    to="/coaches"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#FFF9F5] border border-[#E5E7EB] px-5 py-3 text-sm font-bold text-[#18212F] hover:border-[#18212F]"
                  >
                    View Coaching Profiles
                  </Link>
                </div>
              </div>
              <div className="lg:col-span-6 aspect-[16/10] bg-[#F3F4F6] overflow-hidden">
                <img
                  src="/images/equip-cable-station.webp"
                  alt="Trainer instructing proper cable posture on the fitness floor"
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Photo Gallery Strip + Optional Video Notice */}
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#319B70]">
                  Training Media &amp; Photo Gallery
                </span>
                <h2 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-[#18212F]">
                  Inside Our Training Space
                </h2>
              </div>
              <Link
                to="/media"
                className="inline-flex items-center gap-2 text-sm font-bold text-[#DC2626] hover:underline"
              >
                <PlayCircle className="h-4 w-4" />
                {publishedVideos.length > 0
                  ? `Open Gallery & ${publishedVideos.length} Videos`
                  : 'Open Photo Gallery & Media Hub'}
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {publishedGallery.map((photo) => (
                <Link
                  key={photo.id || photo.title}
                  to="/media"
                  className="group rounded-2xl overflow-hidden bg-white border border-[#E5E7EB]"
                >
                  <div className="img-editorial-zoom aspect-[4/3] overflow-hidden bg-[#F3F4F6]">
                    <img
                      src={photo.image_url}
                      alt={photo.title}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="p-3.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#697386]">
                      {photo.category}
                    </span>
                    <h3 className="mt-0.5 font-display text-sm font-bold text-[#18212F] group-hover:text-[#EF4444]">
                      {photo.title}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Visit & Location Strip */}
          <div className="rounded-2xl bg-[#FFF9F5] border border-[#E5E7EB] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#EF4444]">
                <MapPin className="h-4 w-4" /> {displayAddress}
              </div>
              <h3 className="font-display text-2xl font-extrabold text-[#18212F]">
                Visit the Club During Morning or Evening Batches
              </h3>
              <p className="text-sm text-[#697386]">
                {settings.working_days}: Morning {settings.morning_hours} · Evening {settings.evening_hours} ({settings.extended_closing}). {settings.sunday_status}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-xl bg-white border border-[#E5E7EB] px-5 py-3 text-sm font-bold text-[#18212F] hover:border-[#18212F]"
              >
                <Phone className="h-4 w-4 text-[#EF4444]" /> Contact &amp; Directions
              </Link>
              <button
                type="button"
                onClick={() => openJoinModal(null)}
                className="inline-flex items-center gap-2 rounded-xl brand-cta-bg px-6 py-3 text-sm font-bold text-white cursor-pointer"
              >
                Join Membership <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
