import { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Camera,
  Video,
  Play,
  ArrowRight,
  X,
  ChevronLeft,
  ChevronRight,
  Dumbbell,
  Info,
} from 'lucide-react';
import SeoHead from '../components/SeoHead';
import { Reveal } from '../components/MotionPrimitives';
import { useSiteData } from '../context/SiteDataContext';
import { resolveAssetUrl } from '../services/api';

export default function MediaGalleryPage({ initialSection = 'all' }) {
  const { galleryPhotos, videos, apiError } = useSiteData();

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [activeVideoSlot, setActiveVideoSlot] = useState(null);

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set((galleryPhotos || []).map((item) => item.category).filter(Boolean))
    );
    return ['All', ...unique];
  }, [galleryPhotos]);

  const filteredPhotos = useMemo(() => {
    if (selectedCategory === 'All') return galleryPhotos || [];
    return (galleryPhotos || []).filter((p) => p.category === selectedCategory);
  }, [galleryPhotos, selectedCategory]);

  const playableVideos = useMemo(
    () => (videos || []).filter((v) => v.is_published && Boolean(v.video_url)),
    [videos]
  );

  const activeVideo = useMemo(() => {
    if (playableVideos.length === 0) return null;
    return (
      playableVideos.find((v) => v.slot_number === activeVideoSlot) ||
      playableVideos[0]
    );
  }, [playableVideos, activeVideoSlot]);

  useEffect(() => {
    if (lightboxIndex === null) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % filteredPhotos.length
        );
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + filteredPhotos.length) % filteredPhotos.length
        );
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxIndex, filteredPhotos.length]);

  const slotCategories = [
    { slot: 1, category: 'Chest Training', fallbackThumb: '/images/video-thumb-chest.webp' },
    { slot: 2, category: 'Back Training', fallbackThumb: '/images/video-thumb-back.webp' },
    { slot: 3, category: 'Leg Training', fallbackThumb: '/images/workout-leg-deadlift.webp' },
    { slot: 4, category: 'General Fitness', fallbackThumb: '/images/gym-interior.webp' },
  ];

  return (
    <>
      <SeoHead
        title={
          initialSection === 'videos'
            ? 'Training Videos | Walzade Health & Fitness Club'
            : 'Training Media & Photo Gallery | Walzade Health & Fitness Club'
        }
        description="Browse real gym training photography, equipment zones, and coach-curated training video demonstrations at Walzade Health & Fitness Club, Nashik."
        path={initialSection === 'videos' ? '/videos' : '/media'}
      />

      {/* Editorial Header */}
      <section className="bg-[#FFF9F5] border-b border-[#E5E7EB] py-14 sm:py-18 overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white border border-[#E5E7EB] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#EF4444]">
              <Camera className="h-3.5 w-3.5" /> Club Gallery &amp; Video Library
            </span>
            <h1 className="mt-4 font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[#18212F]">
              Inside Walzade Health &amp; Fitness Club
            </h1>
            <p className="mt-4 text-base sm:text-lg text-[#697386] leading-relaxed">
              Explore our training spaces, strength and cardio equipment zones, and video guidance slots maintained directly by our coaching team in Nashik.
            </p>
          </div>
        </div>
      </section>

      {/* Training Video Gallery (Featured top when route is /videos) */}
      <section
        id="training-videos"
        className={`py-14 sm:py-18 border-b border-[#E5E7EB] overflow-hidden ${
          initialSection === 'videos' ? 'bg-white' : 'bg-[#F3F4F6]/60'
        }`}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#EF4444]">
                <Video className="h-3.5 w-3.5" /> Coaching Demonstrations
              </span>
              <h2 className="mt-2 font-display text-2xl sm:text-4xl font-extrabold text-[#18212F]">
                Training Video Slots
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#697386] max-w-2xl">
                Four dedicated training video slots covering Chest Training, Back Training, Leg Training, and General Fitness.
              </p>
            </div>
            <Link
              to="/workout-guide"
              className="inline-flex items-center gap-2 self-start md:self-auto rounded-xl bg-white border border-[#E5E7EB] px-4 py-2.5 text-xs sm:text-sm font-bold text-[#18212F] hover:border-[#EF4444]/40 transition-colors"
            >
              View Workout Guide <ArrowRight className="h-4 w-4 text-[#EF4444]" />
            </Link>
          </div>

          {playableVideos.length > 0 && activeVideo ? (
            <div className="space-y-8">
              <div className="rounded-3xl bg-white border border-[#E5E7EB] p-4 sm:p-6 shadow-sm">
                <div className="aspect-video w-full overflow-hidden rounded-2xl bg-[#F3F4F6] border border-[#E5E7EB]">
                  <video
                    key={activeVideo.video_url}
                    src={resolveAssetUrl(activeVideo.video_url)}
                    poster={resolveAssetUrl(activeVideo.thumbnail_url) || undefined}
                    controls
                    preload="metadata"
                    className="h-full w-full object-contain bg-[#18212F]/5"
                  />
                </div>
                <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <span className="inline-flex items-center rounded-full bg-[#FFF9F5] border border-[#EF4444]/20 px-3 py-1 text-xs font-bold text-[#EF4444]">
                      Slot {activeVideo.slot_number} · {activeVideo.category}
                    </span>
                    <h3 className="mt-2 font-display text-xl sm:text-2xl font-bold text-[#18212F]">
                      {activeVideo.title}
                    </h3>
                    {activeVideo.description && (
                      <p className="mt-1 text-sm text-[#697386] max-w-2xl">
                        {activeVideo.description}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {playableVideos.map((vid) => {
                  const selected = vid.slot_number === activeVideo.slot_number;
                  return (
                    <button
                      key={vid.slot_number}
                      type="button"
                      onClick={() => setActiveVideoSlot(vid.slot_number)}
                      className={`text-left rounded-2xl border overflow-hidden transition-all cursor-pointer bg-white ${
                        selected
                          ? 'border-[#EF4444] ring-2 ring-[#EF4444]/15 shadow-sm'
                          : 'border-[#E5E7EB] hover:border-[#EF4444]/40'
                      }`}
                    >
                      <div className="relative h-40 overflow-hidden bg-[#F3F4F6]">
                        <img
                          src={
                            resolveAssetUrl(vid.thumbnail_url) ||
                            '/images/gym-interior.webp'
                          }
                          alt={vid.title}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                        <span className="absolute inset-0 flex items-center justify-center bg-[#18212F]/15">
                          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#EF4444] shadow-md">
                            <Play className="h-4 w-4 fill-current ml-0.5" />
                          </span>
                        </span>
                      </div>
                      <div className="p-4">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#319B70]">
                          {vid.category}
                        </span>
                        <h4 className="mt-1 font-display text-sm font-bold text-[#18212F] line-clamp-2">
                          {vid.title}
                        </h4>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="rounded-3xl bg-white border border-[#E5E7EB] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FFF9F5] border border-[#EF4444]/20 text-[#EF4444]">
                    <Video className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-display text-xl font-bold text-[#18212F]">
                      {apiError ? 'Training Videos Temporarily Unavailable' : 'Training videos coming soon.'}
                    </h3>
                    <p className="mt-1 text-sm text-[#697386] max-w-2xl leading-relaxed">
                      {apiError
                        ? 'Unable to connect to the server to load uploaded videos right now. You can still inspect every workout category and movement cue in our Workout Guide.'
                        : 'Our coaching staff will upload real in-gym demonstrations into these four training slots. Meanwhile, review form cues and instructions in our Workout Guide.'}
                    </p>
                  </div>
                </div>
                <Link
                  to="/workout-guide"
                  className="inline-flex items-center justify-center gap-2 shrink-0 rounded-xl bg-[#EF4438] bg-[#EF4444] px-5 py-3 text-sm font-bold text-white hover:bg-[#DC2626] transition-colors"
                >
                  Open Workout Guide <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {slotCategories.map((slotMeta) => {
                  const dbSlot = (videos || []).find(
                    (v) => Number(v.slot_number) === slotMeta.slot
                  );
                  return (
                    <div
                      key={slotMeta.slot}
                      className="rounded-2xl bg-white border border-[#E5E7EB] overflow-hidden"
                    >
                      <div className="relative h-40 overflow-hidden bg-[#F3F4F6]">
                        <img
                          src={
                            resolveAssetUrl(dbSlot?.thumbnail_url) ||
                            slotMeta.fallbackThumb
                          }
                          alt={dbSlot?.category || slotMeta.category}
                          loading="lazy"
                          className="h-full w-full object-cover opacity-85"
                        />
                        <span className="absolute top-3 left-3 rounded-full bg-white/95 border border-[#E5E7EB] px-2.5 py-1 text-[11px] font-bold text-[#18212F]">
                          Slot {slotMeta.slot}
                        </span>
                      </div>
                      <div className="p-4">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#697386]">
                          {dbSlot?.category || slotMeta.category}
                        </span>
                        <h4 className="mt-1 font-display text-sm font-bold text-[#18212F]">
                          {dbSlot?.title || `${slotMeta.category} Slot`}
                        </h4>
                        <p className="mt-1 text-xs text-[#697386]">
                          Awaiting club video upload
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Club Photo Gallery */}
      <section className="py-14 sm:py-20 bg-white overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#319B70]">
                <Dumbbell className="h-3.5 w-3.5" /> Training Environment
              </span>
              <h2 className="mt-2 font-display text-2xl sm:text-4xl font-extrabold text-[#18212F]">
                Photo Gallery
              </h2>
            </div>

            {/* Category Filter */}
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(cat);
                      setLightboxIndex(null);
                    }}
                    className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-bold border transition-all cursor-pointer ${
                      active
                        ? 'bg-[#18212F] text-white border-[#18212F]'
                        : 'bg-white text-[#697386] border-[#E5E7EB] hover:text-[#18212F] hover:border-[#18212F]/30'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {filteredPhotos.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredPhotos.map((photo, index) => (
                <Reveal key={photo.id || photo.title} delay={index * 0.04}>
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(index)}
                    className="group w-full text-left rounded-2xl bg-white border border-[#E5E7EB] overflow-hidden shadow-2xs hover:shadow-md transition-all cursor-pointer"
                  >
                    <div className="aspect-4/3 overflow-hidden bg-[#F3F4F6]">
                      <img
                        src={resolveAssetUrl(photo.image_url)}
                        alt={photo.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-5">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#EF4444]">
                        {photo.category}
                      </span>
                      <h3 className="mt-1 font-display text-lg font-bold text-[#18212F]">
                        {photo.title}
                      </h3>
                      {photo.caption && (
                        <p className="mt-1.5 text-sm text-[#697386] line-clamp-2 leading-relaxed">
                          {photo.caption}
                        </p>
                      )}
                    </div>
                  </button>
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="rounded-3xl bg-[#F3F4F6] border border-[#E5E7EB] p-10 text-center">
              <p className="font-display font-bold text-[#18212F]">
                No photos currently listed in this category.
              </p>
            </div>
          )}

          <div className="rounded-2xl bg-[#FFF9F5] border border-[#E5E7EB] p-5 flex items-start gap-3">
            <Info className="h-5 w-5 text-[#EF4444] shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm text-[#697386] leading-relaxed">
              Club photography and video slots can be updated or replaced directly by administrators inside the Admin Dashboard as new facilities photos and coaching demonstrations are added.
            </p>
          </div>
        </div>
      </section>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {lightboxIndex !== null && filteredPhotos[lightboxIndex] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxIndex(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#18212F]/75 backdrop-blur-xs p-4"
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-4xl w-full rounded-3xl bg-white border border-[#E5E7EB] overflow-hidden shadow-2xl"
            >
              <button
                type="button"
                aria-label="Close photo preview"
                onClick={() => setLightboxIndex(null)}
                className="absolute top-4 right-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 border border-[#E5E7EB] text-[#18212F] hover:text-[#EF4444] shadow-sm cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="relative bg-[#F3F4F6] aspect-16/10 max-h-[70vh] flex items-center justify-center overflow-hidden">
                <img
                  src={resolveAssetUrl(filteredPhotos[lightboxIndex].image_url)}
                  alt={filteredPhotos[lightboxIndex].title}
                  className="h-full w-full object-contain"
                />

                {filteredPhotos.length > 1 && (
                  <>
                    <button
                      type="button"
                      aria-label="Previous photo"
                      onClick={() =>
                        setLightboxIndex(
                          (lightboxIndex - 1 + filteredPhotos.length) %
                            filteredPhotos.length
                        )
                      }
                      className="absolute left-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 border border-[#E5E7EB] text-[#18212F] shadow-sm cursor-pointer"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next photo"
                      onClick={() =>
                        setLightboxIndex((lightboxIndex + 1) % filteredPhotos.length)
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 border border-[#E5E7EB] text-[#18212F] shadow-sm cursor-pointer"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}
              </div>

              <div className="p-5 sm:p-6 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#EF4444]">
                    {filteredPhotos[lightboxIndex].category}
                  </span>
                  <h3 className="mt-0.5 font-display text-lg font-bold text-[#18212F]">
                    {filteredPhotos[lightboxIndex].title}
                  </h3>
                  {filteredPhotos[lightboxIndex].caption && (
                    <p className="mt-1 text-sm text-[#697386]">
                      {filteredPhotos[lightboxIndex].caption}
                    </p>
                  )}
                </div>
                <span className="text-xs font-semibold text-[#697386] shrink-0">
                  {lightboxIndex + 1} / {filteredPhotos.length}
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
