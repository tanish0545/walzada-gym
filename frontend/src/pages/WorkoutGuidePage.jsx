import { useEffect, useMemo, useState } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  Clock,
  Dumbbell,
  Filter,
  Info,
  Layers,
  Repeat,
  Search,
  ShieldAlert,
  Sparkles,
  Target,
} from 'lucide-react';
import SeoHead from '../components/SeoHead';
import AnatomyDiagram2D from '../components/AnatomyDiagram2D';
import { Reveal } from '../components/MotionPrimitives';
import { useSiteData } from '../context/SiteDataContext';
import { resolveAssetUrl } from '../services/api';

const DIFFICULTIES = ['All', 'Beginner', 'Intermediate', 'All Levels'];

export default function WorkoutGuidePage() {
  const { slug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { workoutCategories } = useSiteData();

  const requestedSlug =
    slug || searchParams.get('category') || workoutCategories[0]?.slug || 'chest-day';

  const [activeCategorySlug, setActiveCategorySlug] = useState(requestedSlug);
  const [searchQuery, setSearchQuery] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('All');
  const [selectedExerciseSlug, setSelectedExerciseSlug] = useState(null);
  const [checkedExercises, setCheckedExercises] = useState({});

  useEffect(() => {
    if (slug && workoutCategories.some((c) => c.slug === slug)) {
      setActiveCategorySlug(slug);
    } else if (searchParams.get('category')) {
      const catParam = searchParams.get('category');
      if (workoutCategories.some((c) => c.slug === catParam)) {
        setActiveCategorySlug(catParam);
      }
    }
  }, [slug, searchParams, workoutCategories]);

  const activeCategory = useMemo(
    () =>
      workoutCategories.find((c) => c.slug === activeCategorySlug) ||
      workoutCategories[0],
    [workoutCategories, activeCategorySlug]
  );

  const filteredExercises = useMemo(() => {
    const list = activeCategory?.exercises || [];
    return list.filter((ex) => {
      const matchesDiff =
        difficultyFilter === 'All' || ex.difficulty === difficultyFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        ex.name.toLowerCase().includes(q) ||
        ex.target_muscle.toLowerCase().includes(q) ||
        ex.equipment_required.toLowerCase().includes(q);
      return matchesDiff && matchesQuery;
    });
  }, [activeCategory, difficultyFilter, searchQuery]);

  useEffect(() => {
    if (filteredExercises.length > 0) {
      const stillPresent = filteredExercises.some((e) => e.slug === selectedExerciseSlug);
      if (!stillPresent) {
        setSelectedExerciseSlug(filteredExercises[0].slug);
      }
    } else {
      setSelectedExerciseSlug(null);
    }
  }, [filteredExercises, selectedExerciseSlug]);

  const activeExercise =
    filteredExercises.find((e) => e.slug === selectedExerciseSlug) ||
    filteredExercises[0] ||
    null;

  const handleCategoryChange = (catSlug) => {
    setActiveCategorySlug(catSlug);
    setSearchQuery('');
    setDifficultyFilter('All');
    if (slug) {
      navigate(`/workout-guide/${catSlug}`, { replace: true });
    } else {
      setSearchParams({ category: catSlug });
    }
  };

  const toggleChecked = (exId) => {
    setCheckedExercises((prev) => ({
      ...prev,
      [exId]: !prev[exId],
    }));
  };

  const categoryExerciseTotal = activeCategory?.exercises?.length || 0;
  const categoryReviewedCount = (activeCategory?.exercises || []).filter(
    (ex) => checkedExercises[ex.id]
  ).length;
  const progressPct =
    categoryExerciseTotal > 0
      ? Math.round((categoryReviewedCount / categoryExerciseTotal) * 100)
      : 0;

  const usesCustomUploadedPhoto = (url) =>
    Boolean(url && url.startsWith('/uploads/'));

  return (
    <>
      <SeoHead
        title={`${activeCategory?.name || 'Workout Plans'} — 2D Anatomical Guide`}
        description="Explore Chest Day, Back Day, Shoulder Day, Arm Day, Leg Day, and Full Body workouts with flat 2D anatomical muscle diagrams at Walzade Health & Fitness Club."
      />

      {/* Page Header */}
      <section className="bg-gradient-to-b from-[#FFF9F5] to-white py-12 sm:py-16 border-b border-[#E5E7EB] overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#E5E7EB] px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#EF4444]">
              <Dumbbell className="h-3.5 w-3.5" /> 2D Anatomical Workout Plans
            </span>
            <h1 className="mt-4 font-display text-3xl sm:text-5xl font-extrabold text-[#18212F]">
              Train Hard. Stay Consistent.
            </h1>
            <p className="mt-3 text-base sm:text-lg text-[#697386]">
              Select any of the six workout categories below to inspect target muscles, step-by-step instructions, posture cues, common mistakes, and beginner-friendly starting guidance.
            </p>
          </Reveal>

          {/* Horizontal Category Selector */}
          <div className="mt-8 flex gap-3 overflow-x-auto pb-2 snap-x">
            {workoutCategories.map((cat) => {
              const isSelected = cat.slug === activeCategory?.slug;
              return (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => handleCategoryChange(cat.slug)}
                  className={`snap-start shrink-0 rounded-2xl px-5 py-3 text-sm font-bold border transition-all cursor-pointer flex items-center gap-2.5 ${
                    isSelected
                      ? 'brand-gradient-bg text-white border-transparent shadow-md'
                      : 'bg-white text-[#191B24] border-[#E8EAF0] hover:border-[#F04438]/40'
                  }`}
                >
                  <span>{cat.name}</span>
                  <span
                    className={`rounded-lg px-2 py-0.5 text-xs ${
                      isSelected ? 'bg-white/20 text-white' : 'bg-[#FFF7F2] text-[#5F6577]'
                    }`}
                  >
                    {cat.exercises?.length || 0}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Active Category Overview with 2D Flat Anatomy Diagram */}
      {activeCategory && (
        <section className="py-10 bg-[#F2F7FE] border-b border-[#E8EAF0]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="rounded-3xl bg-white border border-[#E8EAF0] p-6 sm:p-8 shadow-xs grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5">
                {usesCustomUploadedPhoto(activeCategory.illustration_url) ? (
                  <div className="overflow-hidden rounded-2xl bg-[#FFF7F2] border border-[#E8EAF0] aspect-[4/3]">
                    <img
                      src={activeCategory.illustration_url}
                      alt={`${activeCategory.name} anatomical guide`}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <AnatomyDiagram2D categorySlug={activeCategory.slug} />
                )}
              </div>

              <div className="lg:col-span-7 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF7F2] border border-[#E8EAF0] px-3 py-1 text-xs font-bold text-[#F04438]">
                    <Layers className="h-3.5 w-3.5" /> {activeCategory.subtitle}
                  </span>
                  <span className="text-xs font-semibold text-[#5F6577]">
                    Reviewed: {categoryReviewedCount} / {categoryExerciseTotal} ({progressPct}%)
                  </span>
                </div>

                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#191B24]">
                  {activeCategory.name}
                </h2>
                <p className="text-sm sm:text-base text-[#5F6577] leading-relaxed">
                  {activeCategory.description}
                </p>

                {/* Animated Progress Bar */}
                <div className="h-2.5 w-full rounded-full bg-[#FFF7F2] border border-[#E8EAF0] overflow-hidden">
                  <motion.div
                    animate={{ width: `${Math.max(4, progressPct)}%` }}
                    transition={{ duration: 0.35 }}
                    className="h-full rounded-full bg-[#4CAF78]"
                  />
                </div>

                {/* Search & Difficulty Filters */}
                <div className="pt-2 flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5F6577]" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={`Search inside ${activeCategory.name}...`}
                      className="w-full rounded-xl bg-[#F8F9FC] border border-[#E8EAF0] pl-10 pr-4 py-2.5 text-sm text-[#191B24] focus:outline-none focus:bg-white focus:border-[#F04438]"
                    />
                  </div>
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                    <Filter className="h-4 w-4 text-[#5F6577] shrink-0 mr-1" />
                    {DIFFICULTIES.map((diff) => (
                      <button
                        key={diff}
                        type="button"
                        onClick={() => setDifficultyFilter(diff)}
                        className={`shrink-0 rounded-xl px-3 py-2 text-xs font-bold border transition-colors cursor-pointer ${
                          difficultyFilter === diff
                            ? 'bg-[#191B24] text-white border-[#191B24]'
                            : 'bg-white text-[#5F6577] border-[#E8EAF0] hover:text-[#191B24]'
                        }`}
                      >
                        {diff}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Horizontal Exercise Slider + Detailed Panel + Expandable Accordion */}
      <section className="py-12 sm:py-16 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Horizontal Slider */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-bold text-[#191B24]">
                {activeCategory?.name} Exercise List ({filteredExercises.length})
              </h3>
              <span className="text-xs text-[#5F6577]">Select a card to inspect instructions</span>
            </div>

            {filteredExercises.length === 0 ? (
              <div className="rounded-2xl bg-[#FFF7F2] border border-[#E8EAF0] p-8 text-center text-sm text-[#5F6577]">
                No exercises match that search or filter.
              </div>
            ) : (
              <div className="flex gap-4 overflow-x-auto pb-3 snap-x">
                {filteredExercises.map((ex, idx) => {
                  const isActive = activeExercise?.slug === ex.slug;
                  const isChecked = !!checkedExercises[ex.id];
                  return (
                    <button
                      key={ex.id || ex.slug}
                      type="button"
                      onClick={() => setSelectedExerciseSlug(ex.slug)}
                      className={`snap-start shrink-0 w-72 text-left rounded-2xl p-4 border transition-all cursor-pointer ${
                        isActive
                          ? 'bg-[#FFF7F2] border-[#F04438] shadow-md ring-2 ring-[#F04438]/15'
                          : 'bg-white border-[#E8EAF0] hover:border-[#FF7043]/50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-bold text-[#F04438]">
                          #{idx + 1} · {ex.difficulty}
                        </span>
                        {isChecked && (
                          <span className="inline-flex items-center gap-1 text-[#4CAF78] font-bold">
                            <CheckCircle2 className="h-3.5 w-3.5" /> Reviewed
                          </span>
                        )}
                      </div>
                      <h4 className="mt-2 font-display text-base font-bold text-[#191B24]">
                        {ex.name}
                      </h4>
                      <p className="mt-1 text-xs text-[#5F6577] line-clamp-1">{ex.target_muscle}</p>
                      <div className="mt-3 flex items-center gap-2 text-[11px] font-semibold text-[#191B24]">
                        <span className="rounded-lg bg-white border border-[#E8EAF0] px-2 py-1">
                          {ex.suggested_sets}
                        </span>
                        <span className="rounded-lg bg-white border border-[#E8EAF0] px-2 py-1">
                          {ex.suggested_reps}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Active Exercise Detail Card */}
          {activeExercise && (
            <motion.div
              key={activeExercise.slug}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="rounded-[28px] bg-[#FFF7F2] border border-[#E8EAF0] p-6 sm:p-8 lg:p-10"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-5 space-y-5">
                  {activeExercise.image_url && (
                    <div className="overflow-hidden rounded-2xl bg-white border border-[#E5E7EB] aspect-[4/3] shadow-2xs">
                      <img
                        src={resolveAssetUrl(activeExercise.image_url)}
                        alt={activeExercise.name}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}
                  <AnatomyDiagram2D categorySlug={activeCategory?.slug} />

                  <div className="grid grid-cols-3 gap-3">
                    <div className="rounded-2xl bg-white border border-[#E8EAF0] p-3.5 text-center">
                      <Layers className="h-4 w-4 text-[#F04438] mx-auto" />
                      <div className="mt-1 text-[11px] font-semibold text-[#5F6577]">Sets</div>
                      <div className="font-display text-sm font-bold text-[#191B24]">
                        {activeExercise.suggested_sets}
                      </div>
                    </div>
                    <div className="rounded-2xl bg-white border border-[#E8EAF0] p-3.5 text-center">
                      <Repeat className="h-4 w-4 text-[#4CAF78] mx-auto" />
                      <div className="mt-1 text-[11px] font-semibold text-[#5F6577]">Reps</div>
                      <div className="font-display text-sm font-bold text-[#191B24]">
                        {activeExercise.suggested_reps}
                      </div>
                    </div>
                    <div className="rounded-2xl bg-white border border-[#E8EAF0] p-3.5 text-center">
                      <Clock className="h-4 w-4 text-[#4A90E2] mx-auto" />
                      <div className="mt-1 text-[11px] font-semibold text-[#5F6577]">Rest</div>
                      <div className="font-display text-sm font-bold text-[#191B24]">
                        {activeExercise.rest_interval}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleChecked(activeExercise.id)}
                    className={`w-full inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold border transition-all cursor-pointer ${
                      checkedExercises[activeExercise.id]
                        ? 'bg-[#F1FAF4] text-[#2F7D4E] border-[#4CAF78]/40'
                        : 'bg-white text-[#191B24] border-[#E8EAF0] hover:border-[#F04438]/40'
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {checkedExercises[activeExercise.id] ? 'Reviewed' : 'Mark as Reviewed'}
                  </button>
                </div>

                <div className="lg:col-span-7 space-y-5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-white border border-[#E8EAF0] px-3 py-1 text-xs font-bold text-[#F04438]">
                        {activeCategory?.name}
                      </span>
                      <span className="rounded-full bg-white border border-[#E8EAF0] px-3 py-1 text-xs font-bold text-[#4A90E2]">
                        {activeExercise.difficulty}
                      </span>
                    </div>
                    <h2 className="mt-3 font-display text-2xl sm:text-3xl font-extrabold text-[#191B24]">
                      {activeExercise.name}
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="rounded-2xl bg-white border border-[#E8EAF0] p-4">
                      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F04438]">
                        <Target className="h-4 w-4" /> Target Muscle
                      </div>
                      <p className="mt-1.5 text-sm font-medium text-[#191B24]">
                        {activeExercise.target_muscle}
                      </p>
                    </div>
                    <div className="rounded-2xl bg-white border border-[#E8EAF0] p-4">
                      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#4A90E2]">
                        <Dumbbell className="h-4 w-4" /> Equipment
                      </div>
                      <p className="mt-1.5 text-sm font-medium text-[#191B24]">
                        {activeExercise.equipment_required}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-white border border-[#E8EAF0] p-5">
                    <h3 className="font-display text-base font-bold text-[#191B24] mb-3">
                      Instructions
                    </h3>
                    <ol className="space-y-2.5">
                      {(activeExercise.instructions || []).map((step, i) => (
                        <li key={i} className="flex items-start gap-3 text-sm text-[#191B24]">
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#FFF7F2] border border-[#F04438]/25 text-xs font-bold text-[#F04438]">
                            {i + 1}
                          </span>
                          <span className="leading-relaxed">{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div className="grid grid-cols-1 gap-3.5">
                    <div className="rounded-2xl bg-[#F1FAF4] border border-[#4CAF78]/30 p-4">
                      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#2F7D4E]">
                        <CheckCircle2 className="h-4 w-4" /> Correct Posture
                      </div>
                      <p className="mt-1.5 text-sm text-[#191B24] leading-relaxed">
                        {activeExercise.posture_cues}
                      </p>
                    </div>

                    <div className="rounded-2xl bg-white border border-[#E8EAF0] p-4">
                      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F04438]">
                        <AlertTriangle className="h-4 w-4" /> Common Mistakes
                      </div>
                      <p className="mt-1.5 text-sm text-[#5F6577] leading-relaxed">
                        {activeExercise.common_mistakes}
                      </p>
                    </div>

                    <div className="rounded-2xl bg-[#F2F7FE] border border-[#4A90E2]/30 p-4">
                      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#2B6CB0]">
                        <Sparkles className="h-4 w-4" /> Beginner Guidance
                      </div>
                      <p className="mt-1.5 text-sm text-[#191B24] leading-relaxed">
                        {activeExercise.beginner_guidance}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Expandable Accordion List */}
          <div className="space-y-3">
            <h3 className="font-display text-xl font-bold text-[#191B24]">
              Expandable Exercise Quick Reference — {activeCategory?.name}
            </h3>
            {filteredExercises.map((ex) => {
              const isExpanded = activeExercise?.slug === ex.slug;
              return (
                <div
                  key={`acc-${ex.id || ex.slug}`}
                  className="rounded-2xl bg-white border border-[#E8EAF0] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedExerciseSlug(isExpanded ? null : ex.slug)}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-[#FFF7F2]/60 transition-colors cursor-pointer"
                  >
                    <div>
                      <div className="font-display font-bold text-[#191B24]">{ex.name}</div>
                      <div className="text-xs text-[#5F6577] mt-0.5">
                        {ex.target_muscle} · {ex.equipment_required}
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="hidden sm:inline-flex rounded-lg bg-[#FFF7F2] px-2.5 py-1 text-xs font-bold text-[#F04438]">
                        {ex.suggested_sets} · {ex.suggested_reps}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 text-[#5F6577] transition-transform ${
                          isExpanded ? 'rotate-180' : ''
                        }`}
                      />
                    </div>
                  </button>
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="px-5 pb-5 border-t border-[#E8EAF0] bg-[#FFF7F2]/40 text-sm text-[#5F6577] space-y-2 pt-4"
                      >
                        <p><strong className="text-[#191B24]">Correct posture:</strong> {ex.posture_cues}</p>
                        <p><strong className="text-[#191B24]">Common mistakes:</strong> {ex.common_mistakes}</p>
                        <p><strong className="text-[#191B24]">Beginner guidance:</strong> {ex.beginner_guidance}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          {/* Mandatory Coach Guidance & Safety Reminder */}
          <div className="rounded-3xl bg-[#F1FAF4] border border-[#4CAF78]/35 p-6 flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white border border-[#E8EAF0] text-[#4CAF78]">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div className="space-y-1.5">
              <h3 className="font-display text-base font-bold text-[#191B24]">
                Coach Guidance &amp; Safety Reminder
              </h3>
              <p className="text-xs sm:text-sm text-[#5F6577] leading-relaxed">
                Suggested sets, repetitions, and exercises shown here are starting educational guidelines and should always be adjusted according to your individual ability, mobility, and guidance from our floor coaches. Warm up thoroughly before every workout.
              </p>
              <p className="text-xs text-[#4A90E2] flex items-center gap-1.5 pt-0.5">
                <Info className="h-3.5 w-3.5" />
                Flat 2D anatomical guides illustrate target muscle groups clearly for safe learning.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
