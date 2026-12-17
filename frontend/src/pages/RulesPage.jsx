import {
  Ban,
  CheckCircle2,
  Droplets,
  Footprints,
  ShieldAlert,
  Shirt,
  Sparkles,
  XCircle,
} from 'lucide-react';
import SeoHead from '../components/SeoHead';
import { Reveal, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';

const COMPULSORY_ITEMS = [
  {
    title: 'Sports Shoes',
    desc: 'Clean, closed-toe sports shoes must be worn on the gym floor at all times.',
    icon: Footprints,
    box: 'bg-[#FFF7F2] border-[#F04438]/25 text-[#F04438]',
  },
  {
    title: 'Socks',
    desc: 'Always wear clean socks inside athletic shoes for hygiene and comfort.',
    icon: Sparkles,
    box: 'bg-[#FFF9EC] border-[#FFB547]/40 text-[#B7791F]',
  },
  {
    title: 'Proper Gym Clothing',
    desc: 'Wear clean, comfortable athletic wear suited for safe movement and equipment use.',
    icon: Shirt,
    box: 'bg-[#F2F7FE] border-[#4A90E2]/30 text-[#4A90E2]',
  },
  {
    title: 'Hand Towel',
    desc: 'Bring a personal hand towel to cover benches and wipe sweat off seats after use.',
    icon: Droplets,
    box: 'bg-[#F1FAF4] border-[#4CAF78]/30 text-[#4CAF78]',
  },
];

const DO_RULES = [
  'Clean equipment after use.',
  'Re-rack weights.',
  'Follow coach instructions.',
  'Maintain hygiene.',
  'Respect other members.',
];

const DONT_RULES = [
  'Do not misuse gym equipment.',
  'Do not unnecessarily occupy machines.',
  'Do not disturb other members.',
  'Do not train beyond your safe limits.',
  'Do not enter restricted areas.',
];

export default function RulesPage() {
  return (
    <>
      <SeoHead
        title="Gym Rules"
        description="Compulsory gear, gym etiquette Do's, and safety Don'ts at Walzade Health & Fitness Club, Nashik."
      />

      <section className="bg-gradient-to-b from-[#FFF7F2] to-white py-12 sm:py-16 border-b border-[#E8EAF0]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#E8EAF0] px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#F04438]">
              <ShieldAlert className="h-3.5 w-3.5" /> Club Guidelines
            </span>
            <h1 className="mt-4 font-display text-3xl sm:text-5xl font-extrabold text-[#191B24]">
              Gym Rules &amp; Essentials
            </h1>
            <p className="mt-3 text-base sm:text-lg text-[#5F6577]">
              Simple rules keep our training space clean, welcoming, and safe for every member in Nashik.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Compulsory Items */}
      <section className="py-12 sm:py-16 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="mb-8">
            <span className="text-xs font-bold uppercase tracking-wider text-[#F04438]">
              Compulsory Before Training
            </span>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-[#191B24]">
              What to Bring Every Session
            </h2>
          </Reveal>

          <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {COMPULSORY_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <StaggerItem key={item.title}>
                  <div className="h-full rounded-3xl p-6 surface-card surface-card-lift">
                    <div className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl border ${item.box}`}>
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="mt-4 font-display text-lg font-bold text-[#191B24]">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-[#5F6577] leading-relaxed">{item.desc}</p>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        </div>
      </section>

      {/* Do's and Don'ts */}
      <section className="py-12 sm:py-16 bg-[#F3F4F6]/65 border-t border-[#E5E7EB] overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Reveal direction="left">
            <div className="h-full rounded-3xl bg-white border border-[#E8EAF0] p-6 sm:p-8 shadow-xs">
              <div className="flex items-center gap-3 mb-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F1FAF4] border border-[#4CAF78]/35 text-[#4CAF78]">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#2F7D4E]">
                    Do&rsquo;s
                  </span>
                  <h2 className="font-display text-2xl font-bold text-[#191B24]">
                    Good Floor Habits
                  </h2>
                </div>
              </div>

              <ul className="space-y-3">
                {DO_RULES.map((rule) => (
                  <li
                    key={rule}
                    className="flex items-center gap-3 rounded-2xl bg-[#F1FAF4] border border-[#4CAF78]/25 px-4 py-3.5 text-sm font-semibold text-[#191B24]"
                  >
                    <CheckCircle2 className="h-5 w-5 text-[#4CAF78] shrink-0" />
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          <Reveal direction="right">
            <div className="h-full rounded-3xl bg-white border border-[#E8EAF0] p-6 sm:p-8 shadow-xs">
              <div className="flex items-center gap-3 mb-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF7F2] border border-[#F04438]/30 text-[#F04438]">
                  <Ban className="h-6 w-6" />
                </div>
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#F04438]">
                    Don&rsquo;ts
                  </span>
                  <h2 className="font-display text-2xl font-bold text-[#191B24]">
                    Avoid on the Gym Floor
                  </h2>
                </div>
              </div>

              <ul className="space-y-3">
                {DONT_RULES.map((rule) => (
                  <li
                    key={rule}
                    className="flex items-center gap-3 rounded-2xl bg-[#FFF7F2] border border-[#F04438]/20 px-4 py-3.5 text-sm font-semibold text-[#191B24]"
                  >
                    <XCircle className="h-5 w-5 text-[#F04438] shrink-0" />
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
