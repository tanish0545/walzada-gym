import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { ArrowRight, ChevronDown, Menu, Phone, X } from 'lucide-react';
import BrandLogo from './BrandLogo';
import { useSiteData } from '../context/SiteDataContext';

const PRIMARY_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/programs', label: 'Programs' },
  { to: '/equipment', label: 'Equipment' },
  { to: '/workout-guide', label: 'Workout Guide' },
  { to: '/nutrition', label: 'Nutrition' },
  { to: '/membership', label: 'Membership' },
  { to: '/coaches', label: 'Coaches' },
  { to: '/contact', label: 'Contact' },
];

const CLUB_MORE_LINKS = [
  { to: '/about', label: 'About the Club' },
  { to: '/media', label: 'Training Media & Gallery' },
  { to: '/goals', label: 'Fitness Goal Journey' },
  { to: '/rules', label: 'Gym Rules & Guidelines' },
];

export default function Navbar({ onJoinClick }) {
  const { settings } = useSiteData();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [clubMenuOpen, setClubMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showCallTip, setShowCallTip] = useState(false);
  const location = useLocation();
  const { scrollY } = useScroll();
  const clubDropdownRef = useRef(null);

  useMotionValueEvent(scrollY, 'change', (latest) => {
    setScrolled(latest > 16);
  });

  useEffect(() => {
    setMobileOpen(false);
    setClubMenuOpen(false);
    setShowCallTip(false);
  }, [location.pathname]);

  useEffect(() => {
    const onDocClick = (e) => {
      if (clubDropdownRef.current && !clubDropdownRef.current.contains(e.target)) {
        setClubMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const hasPhone = Boolean(settings?.contact_number && settings.contact_number.trim().length >= 6);
  const isMoreActive = CLUB_MORE_LINKS.some((l) => location.pathname.startsWith(l.to));

  return (
    <header
      className={`sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b transition-all duration-200 ${
        scrolled ? 'border-[#E5E7EB] shadow-xs' : 'border-[#E5E7EB]/80'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8 h-[72px]">
        <Link to="/" className="shrink-0 focus:outline-none">
          <BrandLogo />
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden xl:flex items-center gap-0.5" aria-label="Main navigation">
          {PRIMARY_LINKS.map((item) => {
            const isActive = item.end
              ? location.pathname === item.to
              : location.pathname.startsWith(item.to);
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={`relative px-2.5 py-2 text-[13.5px] font-semibold transition-colors whitespace-nowrap ${
                  isActive ? 'text-[#DC2626]' : 'text-[#18212F] hover:text-[#EF4444]'
                }`}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="navbar-active-underline"
                    transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                    className="absolute left-2.5 right-2.5 -bottom-0.5 h-[2px] rounded-full bg-[#EF4444]"
                  />
                )}
              </NavLink>
            );
          })}

          {/* Club More Dropdown */}
          <div className="relative" ref={clubDropdownRef}>
            <button
              type="button"
              onClick={() => setClubMenuOpen((o) => !o)}
              aria-expanded={clubMenuOpen}
              className={`relative inline-flex items-center gap-1 px-2.5 py-2 text-[13.5px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                isMoreActive ? 'text-[#DC2626]' : 'text-[#18212F] hover:text-[#EF4444]'
              }`}
            >
              Club
              <ChevronDown className={`h-3.5 w-3.5 transition-transform ${clubMenuOpen ? 'rotate-180' : ''}`} />
              {isMoreActive && (
                <motion.span
                  layoutId="navbar-active-underline"
                  transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                  className="absolute left-2.5 right-2.5 -bottom-0.5 h-[2px] rounded-full bg-[#EF4444]"
                />
              )}
            </button>

            <AnimatePresence>
              {clubMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.16 }}
                  className="absolute left-0 mt-2 w-56 rounded-2xl bg-white border border-[#E5E7EB] p-2 shadow-xl z-50"
                >
                  {CLUB_MORE_LINKS.map((sub) => (
                    <NavLink
                      key={sub.to}
                      to={sub.to}
                      className={({ isActive }) =>
                        `block rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                          isActive
                            ? 'bg-[#FFF9F5] text-[#DC2626] font-semibold'
                            : 'text-[#18212F] hover:bg-[#F3F4F6]'
                        }`
                      }
                    >
                      {sub.label}
                    </NavLink>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </nav>

        {/* Right Side CTAs */}
        <div className="flex items-center gap-2.5 relative">
          {hasPhone ? (
            <a
              href={`tel:${settings.contact_number}`}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-white border border-[#E5E7EB] px-3.5 py-2 text-xs font-bold text-[#18212F] hover:border-[#18212F] transition-colors whitespace-nowrap"
            >
              <Phone className="h-3.5 w-3.5 text-[#EF4444]" />
              Call Now
            </a>
          ) : (
            <div className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setShowCallTip((s) => !s)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-[#E5E7EB] px-3.5 py-2 text-xs font-bold text-[#18212F] hover:border-[#18212F] transition-colors whitespace-nowrap cursor-pointer"
              >
                <Phone className="h-3.5 w-3.5 text-[#EF4444]" />
                Call Now
              </button>
              {showCallTip && (
                <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-white border border-[#E5E7EB] p-4 shadow-xl text-xs text-[#697386] z-50">
                  <p className="font-bold text-[#18212F]">Direct Phone Pending</p>
                  <p className="mt-1 leading-relaxed">
                    Club telephone details will appear here once finalized. Use our Contact page to request a callback.
                  </p>
                  <Link
                    to="/contact"
                    className="mt-2.5 inline-flex items-center gap-1 font-bold text-[#DC2626]"
                  >
                    Go to Contact <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={() => onJoinClick?.()}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-xl brand-cta-bg px-4 py-2 text-xs sm:text-sm font-bold text-white shadow-xs transition-transform active:scale-[0.98] cursor-pointer whitespace-nowrap"
          >
            Join Now
            <ArrowRight className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="xl:hidden flex h-10 w-10 items-center justify-center rounded-xl bg-[#F3F4F6] border border-[#E5E7EB] text-[#18212F] cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Tablet / Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22 }}
            className="xl:hidden overflow-hidden bg-white border-t border-[#E5E7EB]"
          >
            <div className="mx-auto max-w-7xl px-4 py-4 space-y-3">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {[...PRIMARY_LINKS, ...CLUB_MORE_LINKS].map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `px-3.5 py-2.5 rounded-xl text-sm font-semibold border transition-colors ${
                        isActive
                          ? 'bg-[#FFF9F5] text-[#DC2626] border-[#EF4444]/35'
                          : 'bg-[#F3F4F6]/60 text-[#18212F] border-[#E5E7EB]'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                {hasPhone ? (
                  <a
                    href={`tel:${settings.contact_number}`}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white border border-[#E5E7EB] px-4 py-3 text-sm font-bold text-[#18212F]"
                  >
                    <Phone className="h-4 w-4 text-[#EF4444]" /> Call Now
                  </a>
                ) : (
                  <Link
                    to="/contact"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white border border-[#E5E7EB] px-4 py-3 text-sm font-bold text-[#18212F]"
                  >
                    <Phone className="h-4 w-4 text-[#EF4444]" /> Contact Desk
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onJoinClick?.();
                  }}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl brand-cta-bg px-4 py-3 text-sm font-bold text-white cursor-pointer"
                >
                  Join Now <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
