/**
 * Pure Flat 2D Anatomical Muscle Diagrams
 * Highlights target muscle groups cleanly for each of the 6 workout categories.
 */

const CATEGORY_HIGHLIGHT = {
  'chest-day': {
    view: 'front',
    primary: ['chest'],
    secondary: ['front-delts', 'triceps'],
    accent: '#EF4444',
    secondaryColor: '#FF8A50',
    bg: '#FFF9F5',
    badge: 'Pectoralis Major & Minor',
  },
  'back-day': {
    view: 'back',
    primary: ['lats', 'mid-back', 'traps'],
    secondary: ['rear-delts'],
    accent: '#FF8A50',
    secondaryColor: '#EF4444',
    bg: '#FFF9F5',
    badge: 'Latissimus Dorsi, Rhomboids & Traps',
  },
  'shoulder-day': {
    view: 'both',
    primary: ['front-delts', 'rear-delts'],
    secondary: ['traps'],
    accent: '#18212F',
    secondaryColor: '#EF4444',
    bg: '#F3F4F6',
    badge: 'Anterior, Lateral & Posterior Deltoids',
  },
  'arm-day': {
    view: 'both',
    primary: ['biceps', 'triceps'],
    secondary: ['forearms'],
    accent: '#EF4444',
    secondaryColor: '#FF8A50',
    bg: '#FFF9F5',
    badge: 'Biceps Brachii, Brachialis & Triceps',
  },
  'leg-day': {
    view: 'both',
    primary: ['quads', 'hamstrings', 'glutes', 'calves'],
    secondary: [],
    accent: '#319B70',
    secondaryColor: '#18212F',
    bg: '#F3F4F6',
    badge: 'Quadriceps, Hamstrings, Glutes & Calves',
  },
  'full-body': {
    view: 'front',
    primary: ['chest', 'core', 'quads', 'front-delts', 'biceps'],
    secondary: ['forearms'],
    accent: '#319B70',
    secondaryColor: '#EF4444',
    bg: '#FFF9F5',
    badge: 'Integrated Multi-Joint Muscle Activation',
  },
};

function FrontBodySvg({ config }) {
  const fill = (part) => {
    if (config.primary.includes(part)) return config.accent;
    if (config.secondary.includes(part)) return config.secondaryColor;
    return '#DFE4EE';
  };

  return (
    <svg viewBox="0 0 180 280" className="w-full h-full" role="img" aria-label="Front anatomical muscle diagram">
      {/* Head & Neck */}
      <circle cx="90" cy="28" r="15" fill="#CBD3E1" />
      <rect x="82" y="42" width="16" height="12" rx="4" fill="#CBD3E1" />
      {/* Upper Traps */}
      <path d="M62 55 L82 48 L98 48 L118 55 L110 62 L70 62 Z" fill={fill('traps')} />

      {/* Deltoids */}
      <ellipse cx="52" cy="70" rx="12" ry="14" fill={fill('front-delts')} />
      <ellipse cx="128" cy="70" rx="12" ry="14" fill={fill('front-delts')} />

      {/* Chest (Pectorals) */}
      <path d="M62 60 Q75 58 88 64 L88 86 Q72 90 60 80 Z" fill={fill('chest')} />
      <path d="M118 60 Q105 58 92 64 L92 86 Q108 90 120 80 Z" fill={fill('chest')} />

      {/* Core / Abs */}
      <rect x="74" y="90" width="14" height="12" rx="3" fill={fill('core')} />
      <rect x="92" y="90" width="14" height="12" rx="3" fill={fill('core')} />
      <rect x="74" y="105" width="14" height="12" rx="3" fill={fill('core')} />
      <rect x="92" y="105" width="14" height="12" rx="3" fill={fill('core')} />
      <rect x="76" y="120" width="12" height="12" rx="3" fill={fill('core')} />
      <rect x="92" y="120" width="12" height="12" rx="3" fill={fill('core')} />

      {/* Biceps & Forearms */}
      <rect x="42" y="84" width="14" height="32" rx="7" fill={fill('biceps')} />
      <rect x="124" y="84" width="14" height="32" rx="7" fill={fill('biceps')} />
      <rect x="39" y="119" width="12" height="34" rx="6" fill={fill('forearms')} />
      <rect x="129" y="119" width="12" height="34" rx="6" fill={fill('forearms')} />

      {/* Pelvis / Shorts outline */}
      <path d="M66 136 L114 136 L118 156 L62 156 Z" fill="#CFD6E4" />

      {/* Quads */}
      <path d="M64 159 L86 159 L83 212 L67 212 Z" fill={fill('quads')} />
      <path d="M94 159 L116 159 L113 212 L97 212 Z" fill={fill('quads')} />

      {/* Lower Legs & Feet */}
      <rect x="68" y="216" width="14" height="42" rx="6" fill={fill('calves')} />
      <rect x="98" y="216" width="14" height="42" rx="6" fill={fill('calves')} />
      <rect x="64" y="260" width="20" height="9" rx="4" fill="#B8C2D4" />
      <rect x="96" y="260" width="20" height="9" rx="4" fill="#B8C2D4" />
    </svg>
  );
}

function BackBodySvg({ config }) {
  const fill = (part) => {
    if (config.primary.includes(part)) return config.accent;
    if (config.secondary.includes(part)) return config.secondaryColor;
    return '#DFE4EE';
  };

  return (
    <svg viewBox="0 0 180 280" className="w-full h-full" role="img" aria-label="Back anatomical muscle diagram">
      {/* Head & Neck */}
      <circle cx="90" cy="28" r="15" fill="#CBD3E1" />
      <rect x="82" y="42" width="16" height="12" rx="4" fill="#CBD3E1" />

      {/* Traps */}
      <path d="M62 55 L90 46 L118 55 L90 92 Z" fill={fill('traps')} />

      {/* Rear Delts */}
      <ellipse cx="52" cy="70" rx="12" ry="14" fill={fill('rear-delts')} />
      <ellipse cx="128" cy="70" rx="12" ry="14" fill={fill('rear-delts')} />

      {/* Mid Back / Rhomboids */}
      <rect x="76" y="68" width="28" height="26" rx="6" fill={fill('mid-back')} />

      {/* Lats */}
      <path d="M60 72 L76 74 L78 118 L64 106 Z" fill={fill('lats')} />
      <path d="M120 72 L104 74 L102 118 L116 106 Z" fill={fill('lats')} />

      {/* Lower Back */}
      <rect x="76" y="98" width="28" height="32" rx="6" fill="#D4DBE7" />

      {/* Triceps & Forearms */}
      <rect x="42" y="84" width="14" height="32" rx="7" fill={fill('triceps')} />
      <rect x="124" y="84" width="14" height="32" rx="7" fill={fill('triceps')} />
      <rect x="39" y="119" width="12" height="34" rx="6" fill={fill('forearms')} />
      <rect x="129" y="119" width="12" height="34" rx="6" fill={fill('forearms')} />

      {/* Glutes */}
      <ellipse cx="77" cy="146" rx="14" ry="14" fill={fill('glutes')} />
      <ellipse cx="103" cy="146" rx="14" ry="14" fill={fill('glutes')} />

      {/* Hamstrings */}
      <rect x="65" y="162" width="20" height="50" rx="8" fill={fill('hamstrings')} />
      <rect x="95" y="162" width="20" height="50" rx="8" fill={fill('hamstrings')} />

      {/* Calves */}
      <ellipse cx="75" cy="232" rx="9" ry="18" fill={fill('calves')} />
      <ellipse cx="105" cy="232" rx="9" ry="18" fill={fill('calves')} />
      <rect x="68" y="252" width="14" height="16" rx="4" fill="#B8C2D4" />
      <rect x="98" y="252" width="14" height="16" rx="4" fill="#B8C2D4" />
    </svg>
  );
}

export default function AnatomyDiagram2D({ categorySlug = 'chest-day', compact = false }) {
  const config = CATEGORY_HIGHLIGHT[categorySlug] || CATEGORY_HIGHLIGHT['full-body'];

  return (
    <div
      className="relative w-full h-full flex flex-col items-center justify-center rounded-2xl border border-[#E8EAF0] overflow-hidden p-3"
      style={{ backgroundColor: config.bg }}
    >
      <div className={`flex items-center justify-center gap-2 w-full ${compact ? 'h-36' : 'h-56 sm:h-64'}`}>
        {(config.view === 'front' || config.view === 'both') && (
          <div className="h-full aspect-[180/280] flex flex-col items-center">
            <FrontBodySvg config={config} />
            {config.view === 'both' && (
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#5F6577] -mt-1">
                Front
              </span>
            )}
          </div>
        )}
        {(config.view === 'back' || config.view === 'both') && (
          <div className="h-full aspect-[180/280] flex flex-col items-center">
            <BackBodySvg config={config} />
            {config.view === 'both' && (
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#5F6577] -mt-1">
                Back
              </span>
            )}
          </div>
        )}
      </div>

      {!compact && (
        <div className="mt-2 inline-flex items-center gap-2 rounded-full bg-white border border-[#E8EAF0] px-3 py-1 text-[11px] font-bold text-[#191B24] shadow-2xs">
          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: config.accent }} />
          <span>{config.badge}</span>
        </div>
      )}
    </div>
  );
}
