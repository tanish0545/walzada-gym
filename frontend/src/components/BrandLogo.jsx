import { useSiteData } from '../context/SiteDataContext';

export default function BrandLogo({ compact = false }) {
  const { settings } = useSiteData();

  if (settings?.logo_url) {
    return (
      <div className="flex items-center gap-3">
        <img
          src={settings.logo_url}
          alt={settings.business_name || 'Walzade Health & Fitness Club'}
          className="h-9 w-auto max-w-[140px] object-contain rounded-lg"
        />
        {!compact && (
          <div className="leading-tight">
            <span className="block font-display text-base font-extrabold text-[#18212F]">
              {settings.logo_text || 'Walzade'}
            </span>
            <span className="block text-[10px] font-bold tracking-[0.14em] uppercase text-[#EF4444]">
              Health &amp; Fitness Club
            </span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2.5 group">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#18212F] text-white shadow-2xs transition-transform duration-200 group-hover:scale-105">
        <svg viewBox="0 0 40 40" className="h-6 w-6" fill="none" aria-hidden="true">
          <path
            d="M8 13L13.5 28L20 16L26.5 28L32 13"
            stroke="#EF4444"
            strokeWidth="3.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="20" cy="10" r="2.2" fill="#FF8A50" />
        </svg>
      </div>
      {!compact && (
        <div className="leading-none">
          <span className="block font-display text-[17px] font-extrabold tracking-tight text-[#18212F]">
            WALZADE
          </span>
          <span className="mt-0.5 block text-[10px] font-bold tracking-[0.14em] uppercase text-[#EF4444]">
            Health &amp; Fitness Club
          </span>
        </div>
      )}
    </div>
  );
}
