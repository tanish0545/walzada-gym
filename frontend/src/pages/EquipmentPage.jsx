import { useEffect, useState } from 'react';
import { Link, useOutletContext, useSearchParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Dumbbell, Info, ShieldCheck } from 'lucide-react';
import SeoHead from '../components/SeoHead';
import { ImageReveal, Reveal, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';
import { useSiteData } from '../context/SiteDataContext';

export default function EquipmentPage() {
  const { openJoinModal } = useOutletContext();
  const { equipmentCategories } = useSiteData();
  const [searchParams, setSearchParams] = useSearchParams();

  const activeCategories = equipmentCategories.filter((c) => Number(c.is_active) !== 0);
  const urlSlug = searchParams.get('category');
  const [activeSlug, setActiveSlug] = useState(
    activeCategories.some((c) => c.slug === urlSlug) ? urlSlug : 'all'
  );

  useEffect(() => {
    if (urlSlug && activeCategories.some((c) => c.slug === urlSlug)) {
      setActiveSlug(urlSlug);
    }
  }, [urlSlug, activeCategories]);

  const displayedCategories =
    activeSlug === 'all'
      ? activeCategories
      : activeCategories.filter((c) => c.slug === activeSlug);

  const selectCategory = (slug) => {
    setActiveSlug(slug);
    if (slug === 'all') {
      setSearchParams({});
    } else {
      setSearchParams({ category: slug });
    }
  };

  return (
    <>
      <SeoHead
        title="Gym Equipment & Facilities"
        description="Explore training zones and equipment categories at Walzade Health & Fitness Club, Nashik: Chest, Back, Shoulder, Leg, Free Weights, and Cardio stations."
      />

      {/* Editorial Header */}
      <section className="bg-[#FFF9F5] border-b border-[#E5E7EB] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <Reveal direction="left" className="lg:col-span-7 space-y-4">
            <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#EF4444]">
              Facilities &amp; Equipment Zones
            </span>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-[#18212F]">
              Dedicated Stations Across Every Workout Category
            </h1>
            <p className="text-base sm:text-lg text-[#697386] leading-relaxed">
              Walzade Health &amp; Fitness Club organizes exercise equipment across Chest, Back, Shoulder, Leg, Free Weights, and Cardio areas so training routines flow cleanly.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => openJoinModal(null)}
                className="inline-flex items-center gap-2 rounded-xl brand-cta-bg px-6 py-3 text-sm font-bold text-white cursor-pointer"
              >
                Schedule a Gym Floor Tour <ArrowRight className="h-4 w-4" />
              </button>
              <Link
                to="/workout-guide"
                className="inline-flex items-center gap-2 rounded-xl bg-white border border-[#E5E7EB] px-5 py-3 text-sm font-bold text-[#18212F] hover:border-[#18212F]"
              >
                View Exercise Guides
              </Link>
            </div>
          </Reveal>

          <ImageReveal className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white aspect-[16/10]">
              <img
                src="/images/gym-equipment.webp"
                alt="Weight plates, Olympic barbells, and free weights floor zone"
                className="h-full w-full object-cover"
              />
            </div>
          </ImageReveal>
        </div>
      </section>

      {/* Factual Inventory Notice & Category Filter */}
      <section className="py-8 bg-white border-b border-[#E5E7EB]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-5">
          <div className="rounded-xl bg-[#F3F4F6] border border-[#E5E7EB] p-4 flex items-start gap-3 text-xs sm:text-sm text-[#697386]">
            <Info className="h-4 w-4 text-[#EF4444] shrink-0 mt-0.5" />
            <p>
              <strong className="text-[#18212F]">Inventory Confirmation Note:</strong> Exercise equipment and dedicated stations per muscle group are available on the gym floor. Specific station items listed below represent editable category examples until exact machine makes/models are confirmed by management.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => selectCategory('all')}
              className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-bold border transition-colors cursor-pointer ${
                activeSlug === 'all'
                  ? 'bg-[#18212F] text-white border-[#18212F]'
                  : 'bg-white text-[#18212F] border-[#E5E7EB] hover:border-[#18212F]'
              }`}
            >
              All Zones ({activeCategories.length})
            </button>
            {activeCategories.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => selectCategory(cat.slug)}
                className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-bold border transition-colors cursor-pointer ${
                  activeSlug === cat.slug
                    ? 'bg-[#EF4444] text-white border-[#EF4444]'
                    : 'bg-white text-[#18212F] border-[#E5E7EB] hover:border-[#18212F]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Equipment Categories & Items */}
      <section className="py-12 sm:py-16 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-14">
          {displayedCategories.map((cat) => (
            <div key={cat.id || cat.slug} className="space-y-6">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-[#E5E7EB]">
                <div>
                  <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#EF4444]">
                    {cat.subtitle}
                  </span>
                  <h2 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-[#18212F]">
                    {cat.name}
                  </h2>
                  <p className="mt-1.5 text-sm text-[#697386] max-w-2xl">
                    {cat.description}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#FFF9F5] border border-[#E5E7EB] px-3 py-1.5 text-xs font-bold text-[#18212F] self-start md:self-auto">
                  <Dumbbell className="h-3.5 w-3.5 text-[#EF4444]" />
                  {(cat.items || []).length} Stations Listed
                </span>
              </div>

              <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {(cat.items || []).map((item) => {
                  const verified = Number(item.is_verified) === 1;
                  return (
                    <StaggerItem key={item.id || item.slug || item.name}>
                      <div className="h-full rounded-2xl overflow-hidden editorial-card flex flex-col">
                        <div className="img-editorial-zoom aspect-[16/10] bg-[#F3F4F6] overflow-hidden relative">
                          <img
                            src={item.image_url || cat.image_url || '/images/gym-equipment.webp'}
                            alt={item.name}
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                          <span
                            className={`absolute top-3 left-3 rounded-lg px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider border ${
                              verified
                                ? 'bg-[#319B70] text-white border-[#319B70]'
                                : 'bg-white/95 text-[#18212F] border-[#E5E7EB]'
                            }`}
                          >
                            {verified ? 'Confirmed on Floor' : 'Category Example'}
                          </span>
                        </div>
                        <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                          <div>
                            <h3 className="font-display text-lg font-bold text-[#18212F]">
                              {item.name}
                            </h3>
                            {item.target_area && (
                              <p className="mt-1 text-xs font-semibold text-[#319B70]">
                                Focus: {item.target_area}
                              </p>
                            )}
                            <p className="mt-2 text-xs sm:text-sm text-[#697386] leading-relaxed">
                              {item.description}
                            </p>
                          </div>
                          <div className="pt-2 border-t border-[#E5E7EB] flex items-center gap-1.5 text-[11px] text-[#697386]">
                            {verified ? (
                              <CheckCircle2 className="h-3.5 w-3.5 text-[#319B70]" />
                            ) : (
                              <ShieldCheck className="h-3.5 w-3.5 text-[#FF8A50]" />
                            )}
                            <span>
                              {verified ? 'Verified club equipment' : 'Pending exact model verification'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </StaggerItem>
                  );
                })}
              </StaggerGrid>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
