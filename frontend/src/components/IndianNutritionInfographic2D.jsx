import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';

export default function IndianNutritionInfographic2D() {
  return (
    <div className="rounded-2xl bg-[#FFF9F5] border border-[#E5E7EB] overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-5 relative bg-[#F3F4F6] min-h-[260px]">
          <img
            src="/images/food-indian-thali.webp"
            alt="Balanced everyday Indian vegetarian meal with roti, dal, paneer curry, and curd"
            className="h-full w-full object-cover"
          />
        </div>

        <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 space-y-5 flex flex-col justify-center">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#319B70]">
              Indian Kitchen Framework
            </span>
            <h3 className="mt-1.5 font-display text-2xl sm:text-3xl font-extrabold text-[#18212F]">
              Everyday Balanced Indian Meals
            </h3>
            <p className="mt-2 text-sm sm:text-base text-[#697386] leading-relaxed">
              Practical gym nutrition does not require imported diet plans. Familiar Indian home cooking pairing protein, measured Roti or Rice, fresh Curd (Dahi), vegetables, and hydration fuels both strength and weight management reliably.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="rounded-xl bg-white border border-[#E5E7EB] p-3.5 space-y-1.5">
              <div className="font-bold text-[#18212F] uppercase tracking-wide">Vegetarian</div>
              <p className="text-[#697386] leading-relaxed">
                Paneer, Dal, Curd, Milk, Chana, Sprouts, Soy, Peanuts
              </p>
            </div>
            <div className="rounded-xl bg-white border border-[#E5E7EB] p-3.5 space-y-1.5">
              <div className="font-bold text-[#EF4444] uppercase tracking-wide">Non-Vegetarian</div>
              <p className="text-[#697386] leading-relaxed">
                Whole Eggs, Egg Whites, Grilled/Home-style Chicken, Fish
              </p>
            </div>
            <div className="rounded-xl bg-white border border-[#E5E7EB] p-3.5 space-y-1.5">
              <div className="font-bold text-[#319B70] uppercase tracking-wide">Carbs &amp; Produce</div>
              <p className="text-[#697386] leading-relaxed">
                Rice, Whole-Wheat Roti, Oats, Seasonal Fruits &amp; Vegetables
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2 text-xs text-[#697386]">
              <CheckCircle2 className="h-4 w-4 text-[#319B70] shrink-0" />
              <span>Educational guide — discuss individualized plans with a qualified nutritionist.</span>
            </div>
            <Link
              to="/nutrition"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#DC2626] hover:underline"
            >
              Read Full Nutrition Guide <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
