import SeoHead from '../components/SeoHead';
import { useSiteData } from '../context/SiteDataContext';

export default function TermsPage() {
  const { settings } = useSiteData();
  const clubName = settings.business_name || 'Walzade Health & Fitness Club';

  return (
    <>
      <SeoHead
        title="Terms & Conditions"
        description={`Terms and conditions for using ${clubName} website and services.`}
      />
      <section className="bg-gradient-to-b from-[#FFF8F5] to-white py-14 border-b border-[#E9EAF0]">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-wider text-[#F04438]">Legal</span>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold text-[#171923]">
            Terms &amp; Conditions
          </h1>
          <p className="mt-2 text-sm text-[#656B78]">
            Guidelines for {clubName}, Nashik, Maharashtra
          </p>
        </div>
      </section>

      <section className="py-12 bg-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-6 text-sm leading-relaxed text-[#656B78]">
          <div className="rounded-3xl bg-[#F7F8FC] border border-[#E9EAF0] p-6 space-y-2">
            <h2 className="font-display text-lg font-bold text-[#171923]">1. Membership Enquiries &amp; Activation</h2>
            <p>
              Submitting a membership enquiry on this website registers your interest and generates a reference number. It does not process an online payment or activate a membership automatically. Memberships become active only after club verification and confirmed enrollment at the facility.
            </p>
          </div>

          <div className="rounded-3xl bg-[#F7F8FC] border border-[#E9EAF0] p-6 space-y-2">
            <h2 className="font-display text-lg font-bold text-[#171923]">2. Educational Health &amp; Fitness Content</h2>
            <p>
              All Workout Guide instructions, Fitness Program overviews, Nutrition &amp; Supplement guides, and Training Journey visuals are educational and motivational resources only. They do not replace individualized medical clearance or guarantee specific weight loss, muscle gain, or timeline outcomes.
            </p>
          </div>

          <div className="rounded-3xl bg-[#F7F8FC] border border-[#E9EAF0] p-6 space-y-2">
            <h2 className="font-display text-lg font-bold text-[#171923]">3. Club Rules &amp; Conduct</h2>
            <p>
              All members and guests must comply with posted Gym Rules &amp; Essentials—including proper sports shoes, clean athletic attire, socks, personal hand towel, equipment re-racking, and respectful floor conduct.
            </p>
          </div>

          <div className="rounded-3xl bg-[#F7F8FC] border border-[#E9EAF0] p-6 space-y-2">
            <h2 className="font-display text-lg font-bold text-[#171923]">4. Pricing &amp; Operating Hours</h2>
            <p>
              Published membership plans and club timings ({settings.working_days}: Morning {settings.morning_hours}, Evening {settings.evening_hours}) may be updated by management via official club announcements.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
