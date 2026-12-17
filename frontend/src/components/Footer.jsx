import { Link } from 'react-router-dom';
import { Clock, MapPin, Mail, Phone, Shield } from 'lucide-react';
import BrandLogo from './BrandLogo';
import { useSiteData } from '../context/SiteDataContext';

export default function Footer() {
  const { settings } = useSiteData();
  const displayAddress =
    Number(settings.address_confirmed) === 1 && settings.full_address
      ? settings.full_address
      : `${settings.business_name}, Nashik, Maharashtra`;

  return (
    <footer className="bg-[#FFF9F5] border-t border-[#E5E7EB] text-[#18212F]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div className="space-y-4">
            <Link to="/" className="inline-block">
              <BrandLogo />
            </Link>
            <p className="text-sm leading-relaxed text-[#697386]">
              {settings.tagline || 'Train Stronger. Live Healthier.'} Structured strength, conditioning, workout education, and coaching guidance in Nashik, Maharashtra.
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              {settings.instagram_url && (
                <a
                  href={settings.instagram_url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram"
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-white border border-[#E5E7EB] text-[#697386] hover:text-[#EF4444] hover:border-[#EF4444]/40 transition-colors"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="2" y="2" width="20" height="20" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                  </svg>
                </a>
              )}
              {settings.facebook_url && (
                <a
                  href={settings.facebook_url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Facebook"
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-white border border-[#E5E7EB] text-[#697386] hover:text-[#18212F] hover:border-[#18212F]/40 transition-colors"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                  </svg>
                </a>
              )}
              {settings.youtube_url && (
                <a
                  href={settings.youtube_url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="YouTube"
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-white border border-[#E5E7EB] text-[#697386] hover:text-[#EF4444] hover:border-[#EF4444]/40 transition-colors"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="2" y="5" width="20" height="14" rx="4" />
                    <polygon points="10 9 15 12 10 15 10 9" fill="currentColor" stroke="none" />
                  </svg>
                </a>
              )}
            </div>
          </div>

          {/* Training & Education */}
          <div>
            <h3 className="font-display text-xs font-bold uppercase tracking-[0.14em] text-[#18212F] mb-4">
              Training &amp; Nutrition
            </h3>
            <ul className="space-y-2.5 text-sm text-[#697386]">
              <li><Link to="/programs" className="hover:text-[#EF4444] transition-colors">Fitness Programs</Link></li>
              <li><Link to="/equipment" className="hover:text-[#EF4444] transition-colors">Gym Equipment &amp; Facilities</Link></li>
              <li><Link to="/workout-guide" className="hover:text-[#EF4444] transition-colors">Complete Workout Guide</Link></li>
              <li><Link to="/nutrition" className="hover:text-[#EF4444] transition-colors">Nutrition &amp; Supplements</Link></li>
              <li><Link to="/goals" className="hover:text-[#EF4444] transition-colors">Fitness Goal Journey</Link></li>
            </ul>
          </div>

          {/* Club & Legal */}
          <div>
            <h3 className="font-display text-xs font-bold uppercase tracking-[0.14em] text-[#18212F] mb-4">
              Club &amp; Policies
            </h3>
            <ul className="space-y-2.5 text-sm text-[#697386]">
              <li><Link to="/about" className="hover:text-[#EF4444] transition-colors">About the Club</Link></li>
              <li><Link to="/membership" className="hover:text-[#EF4444] transition-colors">Membership Plans</Link></li>
              <li><Link to="/coaches" className="hover:text-[#EF4444] transition-colors">Trainers &amp; Coaching</Link></li>
              <li><Link to="/media" className="hover:text-[#EF4444] transition-colors">Training Media &amp; Gallery</Link></li>
              <li><Link to="/rules" className="hover:text-[#EF4444] transition-colors">Gym Rules &amp; Guidelines</Link></li>
              <li><Link to="/privacy-policy" className="hover:text-[#EF4444] transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-[#EF4444] transition-colors">Terms &amp; Conditions</Link></li>
            </ul>
          </div>

          {/* Hours & Nashik Address */}
          <div className="space-y-3.5">
            <h3 className="font-display text-xs font-bold uppercase tracking-[0.14em] text-[#18212F] mb-4">
              Location &amp; Hours
            </h3>
            <div className="flex items-start gap-2.5 text-sm text-[#697386]">
              <MapPin className="h-4 w-4 text-[#EF4444] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#18212F]">{displayAddress}</p>
                {Number(settings.address_confirmed) !== 1 && (
                  <p className="text-xs text-[#697386] mt-0.5">
                    Nashik, Maharashtra (exact street address pending client confirmation).
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-start gap-2.5 text-sm text-[#697386]">
              <Clock className="h-4 w-4 text-[#319B70] shrink-0 mt-0.5" />
              <div className="space-y-0.5 text-xs sm:text-sm">
                <p className="font-semibold text-[#18212F]">{settings.working_days}</p>
                <p>Morning: {settings.morning_hours}</p>
                <p>Evening: {settings.evening_hours}</p>
                <p className="text-xs font-semibold text-[#DC2626]">{settings.extended_closing}</p>
                <p className="text-xs text-[#697386] pt-0.5">{settings.sunday_status}</p>
              </div>
            </div>

            {settings.contact_number && (
              <div className="flex items-center gap-2.5 text-sm">
                <Phone className="h-4 w-4 text-[#18212F] shrink-0" />
                <a href={`tel:${settings.contact_number}`} className="font-semibold text-[#18212F] hover:text-[#EF4444]">
                  {settings.contact_number}
                </a>
              </div>
            )}

            {settings.email && (
              <div className="flex items-center gap-2.5 text-sm">
                <Mail className="h-4 w-4 text-[#FF8A50] shrink-0" />
                <a href={`mailto:${settings.email}`} className="text-[#697386] hover:text-[#EF4444]">
                  {settings.email}
                </a>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Legal Row */}
        <div className="mt-12 pt-6 border-t border-[#E5E7EB] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#697386]">
          <p>
            © {new Date().getFullYear()} {settings.business_name}. All rights reserved. Nashik, Maharashtra, India.
          </p>
          <div className="flex items-center gap-4">
            <Link to="/contact" className="hover:text-[#18212F] transition-colors">
              Contact &amp; Directions
            </Link>
            <Link to="/admin/login" className="inline-flex items-center gap-1 hover:text-[#EF4444] transition-colors">
              <Shield className="h-3.5 w-3.5" />
              Club Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
