import SeoHead from '../components/SeoHead';
import { useSiteData } from '../context/SiteDataContext';

export default function PrivacyPolicyPage() {
  const { settings } = useSiteData();
  const clubName = settings.business_name || 'Walzade Health & Fitness Club';

  return (
    <>
      <SeoHead
        title="Privacy Policy"
        description={`Privacy policy for ${clubName} in Nashik, Maharashtra.`}
      />
      <section className="bg-gradient-to-b from-[#FFF8F5] to-white py-14 border-b border-[#E9EAF0]">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-wider text-[#F04438]">Legal</span>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold text-[#171923]">
            Privacy Policy
          </h1>
          <p className="mt-2 text-sm text-[#656B78]">
            Effective for {clubName} ({settings.city_region})
          </p>
        </div>
      </section>

      <section className="py-12 bg-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-6 text-sm leading-relaxed text-[#656B78]">
          <div className="rounded-3xl bg-[#F7F8FC] border border-[#E9EAF0] p-6 space-y-2">
            <h2 className="font-display text-lg font-bold text-[#171923]">1. Information We Collect</h2>
            <p>
              When you submit a membership enquiry or contact form on this website, we collect the details you voluntarily provide—such as your name, mobile number, optional email address, fitness goal, preferred training slot, and visit request notes.
            </p>
          </div>

          <div className="rounded-3xl bg-[#F7F8FC] border border-[#E9EAF0] p-6 space-y-2">
            <h2 className="font-display text-lg font-bold text-[#171923]">2. How We Use Enquiry Details</h2>
            <p>
              Your enquiry data is stored securely in our club database solely to respond to your questions, schedule a requested gym tour, or guide you through membership enrollment at {clubName}. We do not sell or rent visitor contact information to third-party marketers.
            </p>
          </div>

          <div className="rounded-3xl bg-[#F7F8FC] border border-[#E9EAF0] p-6 space-y-2">
            <h2 className="font-display text-lg font-bold text-[#171923]">3. Sessions &amp; Security</h2>
            <p>
              Public visitors can browse workout guides, equipment zones, fitness programs, sports nutrition articles, and training media galleries without creating an account. Essential session cookies are used strictly for administrative authentication and CSRF security.
            </p>
          </div>

          <div className="rounded-3xl bg-[#F7F8FC] border border-[#E9EAF0] p-6 space-y-2">
            <h2 className="font-display text-lg font-bold text-[#171923]">4. Contact &amp; Data Requests</h2>
            <p>
              To update or request removal of a previously submitted enquiry, please contact the club front desk or submit a request via our Contact page referencing your enquiry reference number.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
