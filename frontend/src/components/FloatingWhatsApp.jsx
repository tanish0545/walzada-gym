import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, X, ArrowRight } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { sanitizePhoneDigits } from '../data/brandDefaults';

export default function FloatingWhatsApp() {
  const { settings } = useSiteData();
  const [showNotice, setShowNotice] = useState(false);

  const digits = sanitizePhoneDigits(settings.whatsapp_number);
  const hasWhatsApp = digits.length >= 10;

  if (hasWhatsApp) {
    const prefill = encodeURIComponent(
      `Hello ${settings.business_name}, I would like to enquire about gym membership and timings in Nashik.`
    );
    return (
      <a
        href={`https://wa.me/${digits}?text=${prefill}`}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat on WhatsApp"
        className="fixed bottom-5 right-5 z-40 flex items-center gap-2.5 rounded-full bg-white border border-[#319B70]/40 px-4 py-3 text-sm font-semibold text-[#18212F] shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#319B70] text-white">
          <MessageCircle className="h-4 w-4" />
        </span>
        <span className="hidden sm:inline">WhatsApp Us</span>
      </a>
    );
  }

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2">
      {showNotice && (
        <div className="w-72 rounded-2xl bg-white border border-[#E5E7EB] p-4 shadow-xl text-left">
          <div className="flex items-start justify-between gap-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[#EF4444]">
              WhatsApp Desk
            </p>
            <button
              type="button"
              onClick={() => setShowNotice(false)}
              aria-label="Dismiss WhatsApp notice"
              className="text-[#697386] hover:text-[#18212F] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-1.5 text-xs text-[#697386] leading-relaxed">
            Our official WhatsApp number is being confirmed by club management. Meanwhile, send your enquiry directly online and our team will reach out.
          </p>
          <Link
            to="/contact"
            onClick={() => setShowNotice(false)}
            className="mt-3 inline-flex items-center gap-1.5 rounded-xl brand-cta-bg px-3.5 py-2 text-xs font-semibold text-white"
          >
            Go to Contact Form
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      <button
        type="button"
        onClick={() => setShowNotice((s) => !s)}
        aria-label="WhatsApp Enquiry"
        className="flex items-center gap-2.5 rounded-full bg-white border border-[#E5E7EB] px-4 py-3 text-sm font-semibold text-[#18212F] shadow-lg hover:shadow-xl hover:border-[#319B70] transition-all cursor-pointer"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#319B70] text-white">
          <MessageCircle className="h-4 w-4" />
        </span>
        <span className="hidden sm:inline">WhatsApp Enquiry</span>
      </button>
    </div>
  );
}
