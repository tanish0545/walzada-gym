import { useState } from 'react';
import { BookOpen, CheckCircle2, HelpCircle, Info, ShieldAlert, Utensils } from 'lucide-react';
import SeoHead from '../components/SeoHead';
import IndianNutritionInfographic2D from '../components/IndianNutritionInfographic2D';
import { ImageReveal, Reveal, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';
import { useSiteData } from '../context/SiteDataContext';

const SUPPLEMENT_CATS = [
  'All',
  'Protein Supplements',
  'Creatine',
  'Pre-workout',
  'Post-workout',
  'Other Sports Nutrition',
];

const ARTICLE_CATS = ['All', 'Protein', 'Creatine', 'Pre-workout', 'Post-workout', 'General Nutrition'];

const INDIAN_FOOD_COLUMNS = [
  {
    title: 'Vegetarian Protein & Fuel',
    badgeColor: '#319B70',
    image: '/images/food-indian-thali.webp',
    alt: 'Indian vegetarian thali with paneer, dal, roti, and curd',
    foods: ['Paneer', 'Dal (Toor / Moong / Masoor)', 'Curd (Dahi)', 'Milk', 'Kala / Kabuli Chana', 'Moong Sprouts', 'Soy Chunks & Tofu', 'Peanuts & Peanut Butter'],
  },
  {
    title: 'Non-Vegetarian Protein Sources',
    badgeColor: '#EF4444',
    image: '/images/food-chicken-veggies.webp',
    alt: 'Grilled chicken breast served with sautéed vegetables',
    foods: ['Whole Boiled Eggs', 'Egg Whites / Bhurji', 'Grilled or Home-Cooked Chicken', 'Fresh Fish'],
  },
  {
    title: 'Daily Energy & Fiber',
    badgeColor: '#FF8A50',
    image: '/images/food-sprouts-chana.webp',
    alt: 'Indian moong and chana sprouts snack plate',
    foods: ['Whole-Wheat Roti / Phulka', 'Steamed Rice', 'Rolled Oats & Daliya', 'Seasonal Fresh Fruits', 'Green Vegetables & Salads'],
  },
];

export default function NutritionPage() {
  const { supplements, nutritionArticles } = useSiteData();
  const [suppFilter, setSuppFilter] = useState('All');
  const [articleFilter, setArticleFilter] = useState('All');

  const publishedSupplements = supplements.filter((s) => Number(s.is_published) !== 0);
  const filteredSupplements =
    suppFilter === 'All'
      ? publishedSupplements
      : publishedSupplements.filter((s) => s.category === suppFilter);

  const publishedArticles = nutritionArticles.filter((a) => Number(a.is_published) !== 0);
  const filteredArticles =
    articleFilter === 'All'
      ? publishedArticles
      : publishedArticles.filter((a) => a.category === articleFilter);

  return (
    <>
      <SeoHead
        title="Nutrition & Sports Supplements"
        description="Informational sports nutrition supplement showcase (Whey Protein, Whey Isolate, Plant Protein, Creatine, Electrolytes) and everyday Indian Nutrition Guide (Paneer, Dal, Curd, Eggs, Chicken, Oats) at Walzade Health & Fitness Club."
      />

      {/* Editorial Header */}
      <section className="bg-[#FFF9F5] border-b border-[#E5E7EB] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <Reveal direction="left" className="lg:col-span-7 space-y-4">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#319B70]">
              <Utensils className="h-3.5 w-3.5" /> Sports Nutrition &amp; Indian Food Education
            </span>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-[#18212F]">
              Fuel Recovery With Smart Food &amp; Clear Supplement Knowledge
            </h1>
            <p className="text-base sm:text-lg text-[#697386] leading-relaxed">
              Practical nutrition education combining everyday Indian Vegetarian and Non-Vegetarian staples with unbiased product information on Whey Protein, Creatine, Pre-workout awareness, Electrolytes, and recovery foods.
            </p>
            <div className="inline-flex items-center gap-2 rounded-xl bg-white border border-[#E5E7EB] px-4 py-2 text-xs font-semibold text-[#18212F]">
              <Info className="h-4 w-4 text-[#EF4444] shrink-0" />
              Informational education resource — not an online supplement store and not medical advice.
            </div>
          </Reveal>

          <ImageReveal className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white aspect-[4/3]">
              <img
                src="/images/supp-whey-creatine.webp"
                alt="Whey protein and micronised creatine sports nutrition educational product photograph"
                className="h-full w-full object-cover"
              />
            </div>
          </ImageReveal>
        </div>
      </section>

      {/* Part A: Sports Nutrition & Supplement Products Showcase */}
      <section className="py-12 sm:py-16 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#EF4444]">
                Sports Nutrition Information Shelf
              </span>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-[#18212F]">
                Supplement Categories &amp; Common Usage Education
              </h2>
            </div>
          </div>

          <div className="rounded-xl bg-[#F3F4F6] border border-[#E5E7EB] p-4 flex items-start gap-3 text-xs sm:text-sm text-[#697386]">
            <ShieldAlert className="h-4 w-4 text-[#EF4444] shrink-0 mt-0.5" />
            <p>
              <strong className="text-[#18212F]">Informational Showcase Notice:</strong> Product cards below educate members about common sports nutrition options. They are not confirmed inventory sold or stocked by the club, carry no online checkout or invented prices, and do not endorse brands or replace professional dietary guidance.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {SUPPLEMENT_CATS.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSuppFilter(cat)}
                className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-bold border transition-colors cursor-pointer ${
                  suppFilter === cat
                    ? 'bg-[#18212F] text-white border-[#18212F]'
                    : 'bg-white text-[#18212F] border-[#E5E7EB] hover:border-[#18212F]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredSupplements.map((prod) => (
              <StaggerItem key={prod.id || prod.slug}>
                <article className="h-full rounded-2xl overflow-hidden editorial-card flex flex-col">
                  <div className="img-editorial-zoom aspect-[16/10] bg-[#FFF9F5] overflow-hidden relative">
                    <img
                      src={prod.image_url || '/images/nutrition-supplements.webp'}
                      alt={prod.name}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute top-3 left-3 rounded-lg bg-white/95 border border-[#E5E7EB] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#18212F]">
                      {prod.category}
                    </span>
                  </div>
                  <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <h3 className="font-display text-xl font-bold text-[#18212F]">
                        {prod.name}
                      </h3>
                      <p className="mt-1 text-xs font-bold text-[#EF4444]">
                        Purpose: {prod.general_purpose}
                      </p>
                      <p className="mt-2.5 text-sm text-[#697386] leading-relaxed">
                        {prod.description}
                      </p>
                    </div>
                    <div className="pt-3 border-t border-[#E5E7EB] space-y-1.5 text-xs text-[#697386]">
                      <div className="font-bold text-[#18212F]">Safety &amp; Context</div>
                      <p>{prod.usage_notes}</p>
                      <div className="pt-1 text-[11px] font-semibold text-[#697386]">
                        {Number(prod.is_stock_confirmed) === 1
                          ? 'Inquire at club front desk'
                          : 'Educational showcase item · Not an e-commerce listing'}
                      </div>
                    </div>
                  </div>
                </article>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* Part B: Indian Food Guide */}
      <section className="py-12 sm:py-16 bg-[#FFF9F5] border-y border-[#E5E7EB]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <IndianNutritionInfographic2D />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {INDIAN_FOOD_COLUMNS.map((col) => (
              <div key={col.title} className="rounded-2xl overflow-hidden bg-white border border-[#E5E7EB] flex flex-col">
                <div className="aspect-[16/10] bg-[#F3F4F6] overflow-hidden">
                  <img
                    src={col.image}
                    alt={col.alt}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-6 flex-1 space-y-3">
                  <span
                    className="inline-block rounded-md px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white"
                    style={{ backgroundColor: col.badgeColor }}
                  >
                    {col.title}
                  </span>
                  <ul className="space-y-2 text-sm text-[#18212F]">
                    {col.foods.map((food) => (
                      <li key={food} className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-[#319B70] shrink-0" />
                        <span>{food}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>

          {/* Sample Balanced Everyday Meals */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            <div className="rounded-2xl bg-white border border-[#E5E7EB] p-5 space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-[#FF8A50]">
                Pre-Workout Meal Ideas
              </div>
              <p className="text-sm text-[#697386] leading-relaxed">
                1 Banana or 1 tbsp Peanut Butter on whole-wheat toast, soaked oats with milk, or boiled potato 45–60 min before floor workouts.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#E5E7EB] p-5 space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-[#319B70]">
                Post-Workout Recovery Meals
              </div>
              <p className="text-sm text-[#697386] leading-relaxed">
                100g Paneer Bhurji or 3–4 Boiled Eggs / Grilled Chicken paired with 2 Rotis or Rice, thick Dal, fresh salad, and Dahi (Curd).
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#E5E7EB] p-5 space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-[#EF4444]">
                Hydration &amp; Restful Sleep
              </div>
              <p className="text-sm text-[#697386] leading-relaxed">
                Sip water steadily throughout the day alongside homemade chaas or nimbu pani, and prioritize 7–8 hours of quality sleep for real recovery.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Part C: Educational Nutrition Guides (Editable in Admin) */}
      <section className="py-12 sm:py-16 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#EF4444]">
                Deep-Dive Guides
              </span>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-[#18212F]">
                Nutrition &amp; Recovery Reading Modules
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {ARTICLE_CATS.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setArticleFilter(cat)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-bold border transition-colors cursor-pointer ${
                    articleFilter === cat
                      ? 'bg-[#EF4444] text-white border-[#EF4444]'
                      : 'bg-white text-[#18212F] border-[#E5E7EB] hover:border-[#18212F]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredArticles.map((art) => (
              <article key={art.id || art.slug} className="rounded-2xl bg-white border border-[#E5E7EB] overflow-hidden flex flex-col">
                <div className="aspect-[16/9] bg-[#F3F4F6] overflow-hidden">
                  <img
                    src={art.image_url || '/images/food-oats-fruit.webp'}
                    alt={art.title}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-6 space-y-4 flex-1">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#319B70]">
                    <BookOpen className="h-3.5 w-3.5" /> {art.category}
                  </span>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-[#18212F]">
                    {art.title}
                  </h3>
                  <p className="text-sm text-[#697386]">{art.summary}</p>

                  <div className="space-y-3 pt-1">
                    {(art.sections || []).map((sec) => (
                      <div key={sec.heading} className="rounded-xl bg-[#FFF9F5] border border-[#E5E7EB] p-4">
                        <h4 className="font-display text-sm font-bold text-[#18212F]">{sec.heading}</h4>
                        <p className="mt-1 text-xs sm:text-sm text-[#697386] leading-relaxed">{sec.body}</p>
                      </div>
                    ))}
                  </div>

                  {(art.faq || []).length > 0 && (
                    <div className="pt-2 border-t border-[#E5E7EB] space-y-2">
                      {art.faq.map((f) => (
                        <div key={f.q} className="text-xs">
                          <div className="font-bold text-[#18212F] flex items-center gap-1.5">
                            <HelpCircle className="h-3.5 w-3.5 text-[#EF4444]" /> {f.q}
                          </div>
                          <p className="mt-0.5 text-[#697386]">{f.a}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>

          <div className="rounded-2xl bg-[#FFF9F5] border border-[#E5E7EB] p-5 flex items-start gap-3">
            <ShieldAlert className="h-5 w-5 text-[#EF4444] shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm text-[#697386] leading-relaxed">
              <strong className="text-[#18212F]">Medical Disclaimer:</strong> Educational content on this page does not prescribe supplements, medical doses, or personalized therapeutic diets. Consult a qualified physician or registered nutritionist before beginning creatine, caffeine supplements, or major dietary changes.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
