import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  ShieldCheck,
} from 'lucide-react';
import SeoHead from '../components/SeoHead';
import { Reveal } from '../components/MotionPrimitives';
import { useSiteData } from '../context/SiteDataContext';
import { api } from '../services/api';
import { sanitizePhoneDigits } from '../data/brandDefaults';

const ENQUIRY_TYPES = [
  'General Enquiry',
  'Gym Visit & Tour',
  'Coach Guidance Question',
  'Timings & Facilities',
];

export default function ContactPage() {
  const { openJoinModal } = useOutletContext();
  const { settings } = useSiteData();

  const [form, setForm] = useState({
    customer_name: '',
    mobile_number: '',
    email: '',
    enquiry_type: ENQUIRY_TYPES[0],
    subject: '',
    message: '',
    website: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState(null);

  const displayAddress =
    Number(settings.address_confirmed) === 1 && settings.full_address
      ? settings.full_address
      : `${settings.business_name}, Nashik, Maharashtra`;

  const whatsappDigits = sanitizePhoneDigits(settings.whatsapp_number);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const name = form.customer_name.trim();
    const digits = form.mobile_number.replace(/[^\d]/g, '');

    if (name.length < 2) {
      setError('Please enter your name.');
      return;
    }
    if (digits.length < 10 || digits.length > 13) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (form.message.trim().length < 5) {
      setError('Please enter a brief message.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.submitContactEnquiry({
        customer_name: name,
        mobile_number: form.mobile_number.trim(),
        email: form.email.trim(),
        enquiry_type: form.enquiry_type,
        subject: form.subject.trim(),
        message: form.message.trim(),
        website: form.website,
      });
      setConfirmation(res.data);
      setForm({
        customer_name: '',
        mobile_number: '',
        email: '',
        enquiry_type: ENQUIRY_TYPES[0],
        subject: '',
        message: '',
        website: '',
      });
    } catch (err) {
      setError(err.message || 'Unable to submit enquiry right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SeoHead
        title="Contact"
        description="Contact Walzade Health & Fitness Club in Nashik, Maharashtra. Check working hours (Monday to Saturday, 5:30 AM – 12:30 PM & 4:00 PM – 9:30 PM, extended up to 10 PM) or send an enquiry."
      />

      <section className="bg-gradient-to-b from-[#FFF7F2] to-white py-12 sm:py-16 border-b border-[#E8EAF0]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <Reveal className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#E8EAF0] px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#F04438]">
              <MapPin className="h-3.5 w-3.5" /> Nashik, Maharashtra
            </span>
            <h1 className="mt-4 font-display text-3xl sm:text-5xl font-extrabold text-[#191B24]">
              Contact &amp; Visit the Club
            </h1>
            <p className="mt-3 text-base sm:text-lg text-[#5F6577]">
              Questions about workouts, membership plans, or visiting the floor? Reach out below.
            </p>
          </Reveal>

          <button
            type="button"
            onClick={() => openJoinModal(null)}
            className="shrink-0 inline-flex items-center gap-2 rounded-2xl brand-gradient-bg px-6 py-3.5 text-sm font-bold text-white shadow-sm cursor-pointer"
          >
            Membership Enquiry
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      <section className="py-12 sm:py-16 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Info Column */}
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-3xl bg-[#F2F7FE] border border-[#4A90E2]/30 p-6 space-y-4">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white border border-[#E8EAF0] text-[#F04438]">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-[#191B24]">Location</h2>
                  <p className="mt-1 text-sm font-semibold text-[#191B24]">{displayAddress}</p>
                  {Number(settings.address_confirmed) !== 1 && (
                    <p className="mt-1 text-xs text-[#5F6577]">
                      Exact street address remains editable in club settings until final confirmation.
                    </p>
                  )}
                </div>
              </div>

              {(settings.google_maps_url || settings.directions_url) && (
                <div className="flex flex-wrap gap-2.5 pt-1">
                  {settings.google_maps_url && (
                    <a
                      href={settings.google_maps_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-[#E8EAF0] px-3.5 py-2 text-xs font-bold text-[#191B24]"
                    >
                      Google Maps <ExternalLink className="h-3.5 w-3.5 text-[#F04438]" />
                    </a>
                  )}
                  {settings.directions_url && (
                    <a
                      href={settings.directions_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-[#E8EAF0] px-3.5 py-2 text-xs font-bold text-[#4A90E2]"
                    >
                      Directions <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              )}

              {settings.google_maps_embed_url && (
                <div className="overflow-hidden rounded-2xl border border-[#E8EAF0] bg-white aspect-video">
                  <iframe
                    src={settings.google_maps_embed_url}
                    title="Club Map"
                    className="h-full w-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              )}
            </div>

            <div className="rounded-3xl bg-[#FFF7F2] border border-[#E8EAF0] p-6 space-y-3">
              <div className="flex items-center gap-2.5">
                <Clock className="h-5 w-5 text-[#FF7043]" />
                <h2 className="font-display text-lg font-bold text-[#191B24]">Working Hours</h2>
              </div>
              <p className="text-sm font-bold text-[#191B24]">{settings.working_days}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div className="rounded-2xl bg-white border border-[#E8EAF0] p-3.5">
                  <div className="text-xs font-bold uppercase text-[#5F6577]">Morning</div>
                  <div className="mt-0.5 font-display font-bold text-[#191B24]">
                    {settings.morning_hours}
                  </div>
                </div>
                <div className="rounded-2xl bg-white border border-[#E8EAF0] p-3.5">
                  <div className="text-xs font-bold uppercase text-[#5F6577]">Evening</div>
                  <div className="mt-0.5 font-display font-bold text-[#191B24]">
                    {settings.evening_hours}
                  </div>
                  <div className="text-xs text-[#F04438] font-semibold mt-0.5">
                    {settings.extended_closing}
                  </div>
                </div>
              </div>
              <p className="text-xs text-[#5F6577]">
                <strong className="text-[#191B24]">Sunday:</strong> {settings.sunday_status}
              </p>
            </div>

            <div className="rounded-3xl bg-[#F1FAF4] border border-[#4CAF78]/30 p-6 space-y-3">
              <h2 className="font-display text-lg font-bold text-[#191B24]">Phone &amp; WhatsApp</h2>

              <div className="flex items-center gap-3 text-sm">
                <Phone className="h-4 w-4 text-[#4A90E2] shrink-0" />
                {settings.contact_number ? (
                  <a href={`tel:${settings.contact_number}`} className="font-semibold text-[#191B24] hover:text-[#F04438]">
                    {settings.contact_number}
                  </a>
                ) : (
                  <span className="text-xs text-[#5F6577]">
                    Contact number will appear once updated in admin settings.
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3 text-sm">
                <MessageCircle className="h-4 w-4 text-[#4CAF78] shrink-0" />
                {whatsappDigits.length >= 10 ? (
                  <a
                    href={`https://wa.me/${whatsappDigits}`}
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-[#2F7D4E] hover:underline"
                  >
                    WhatsApp: {settings.whatsapp_number}
                  </a>
                ) : (
                  <span className="text-xs text-[#5F6577]">
                    WhatsApp number pending confirmation in admin settings.
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3 text-sm">
                <Mail className="h-4 w-4 text-[#FFB547] shrink-0" />
                {settings.email ? (
                  <a href={`mailto:${settings.email}`} className="font-semibold text-[#191B24] hover:text-[#F04438]">
                    {settings.email}
                  </a>
                ) : (
                  <span className="text-xs text-[#5F6577]">
                    Email pending confirmation in admin settings.
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Contact Enquiry Form */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl bg-white border border-[#E8EAF0] p-6 sm:p-8 shadow-sm">
              <h2 className="font-display text-2xl font-bold text-[#191B24]">
                Send an Enquiry
              </h2>
              <p className="mt-1.5 text-sm text-[#5F6577]">
                Submit your question or visit preference and our club desk will follow up.
              </p>

              {confirmation && (
                <div className="mt-5 rounded-2xl bg-[#F1FAF4] border border-[#4CAF78]/35 p-5 space-y-2">
                  <div className="flex items-center gap-2 font-display font-bold text-[#2F7D4E]">
                    <CheckCircle2 className="h-5 w-5" />
                    Enquiry Received — Ref: {confirmation.reference_number}
                  </div>
                  <p className="text-xs sm:text-sm text-[#191B24]">
                    Thank you, {confirmation.customer_name}. Your message has been recorded in our database.
                  </p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div className="hidden" aria-hidden="true">
                  <input
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={form.website}
                    onChange={(e) => setForm((f) => ({ ...f, website: e.target.value }))}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wide text-[#5F6577] mb-1.5">
                      Name *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={100}
                      placeholder="Your full name"
                      value={form.customer_name}
                      onChange={(e) => setForm((f) => ({ ...f, customer_name: e.target.value }))}
                      className="w-full rounded-xl bg-[#F8F9FC] border border-[#E8EAF0] px-4 py-2.5 text-sm text-[#191B24] focus:bg-white focus:outline-none focus:border-[#F04438]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wide text-[#5F6577] mb-1.5">
                      Mobile Number *
                    </label>
                    <input
                      type="tel"
                      required
                      maxLength={20}
                      placeholder="10-digit mobile number"
                      value={form.mobile_number}
                      onChange={(e) => setForm((f) => ({ ...f, mobile_number: e.target.value }))}
                      className="w-full rounded-xl bg-[#F8F9FC] border border-[#E8EAF0] px-4 py-2.5 text-sm text-[#191B24] focus:bg-white focus:outline-none focus:border-[#F04438]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wide text-[#5F6577] mb-1.5">
                      Email (Optional)
                    </label>
                    <input
                      type="email"
                      maxLength={160}
                      placeholder="you@example.com"
                      value={form.email}
                      onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                      className="w-full rounded-xl bg-[#F8F9FC] border border-[#E8EAF0] px-4 py-2.5 text-sm text-[#191B24] focus:bg-white focus:outline-none focus:border-[#F04438]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wide text-[#5F6577] mb-1.5">
                      Topic
                    </label>
                    <select
                      value={form.enquiry_type}
                      onChange={(e) => setForm((f) => ({ ...f, enquiry_type: e.target.value }))}
                      className="w-full rounded-xl bg-[#F8F9FC] border border-[#E8EAF0] px-4 py-2.5 text-sm text-[#191B24] focus:bg-white focus:outline-none focus:border-[#F04438]"
                    >
                      {ENQUIRY_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide text-[#5F6577] mb-1.5">
                    Subject (Optional)
                  </label>
                  <input
                    type="text"
                    maxLength={150}
                    placeholder="e.g., Morning batch visit"
                    value={form.subject}
                    onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
                    className="w-full rounded-xl bg-[#F8F9FC] border border-[#E8EAF0] px-4 py-2.5 text-sm text-[#191B24] focus:bg-white focus:outline-none focus:border-[#F04438]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide text-[#5F6577] mb-1.5">
                    Message *
                  </label>
                  <textarea
                    required
                    rows={4}
                    maxLength={1500}
                    placeholder="Tell us what you are looking for or when you'd like to drop in..."
                    value={form.message}
                    onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                    className="w-full rounded-xl bg-[#F8F9FC] border border-[#E8EAF0] px-4 py-2.5 text-sm text-[#191B24] focus:bg-white focus:outline-none focus:border-[#F04438]"
                  />
                </div>

                {error && (
                  <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
                    {error}
                  </div>
                )}

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                  <div className="flex items-center gap-2 text-xs text-[#5F6577]">
                    <ShieldCheck className="h-4 w-4 text-[#4CAF78]" />
                    <span>Validated form with spam protection.</span>
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-2 rounded-2xl brand-gradient-bg px-7 py-3.5 text-sm font-bold text-white shadow-md hover:opacity-95 disabled:opacity-60 cursor-pointer"
                  >
                    <Send className="h-4 w-4" />
                    {submitting ? 'Sending...' : 'Send Enquiry'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
