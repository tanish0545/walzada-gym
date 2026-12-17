import {
  Activity,
  Award,
  Camera,
  CheckCircle2,
  CreditCard,
  Dumbbell,
  Flame,
  Inbox,
  Layers,
  MessageSquare,
  Package,
  Sparkles,
  Target,
  Users,
  Video,
} from 'lucide-react';
import { formatINR } from '../../../data/brandDefaults';

export default function OverviewTab({ dashboard, settings, onNavigateTab }) {
  const counts = dashboard?.counts || {};
  const recent = dashboard?.recent_submissions || [];

  const statCards = [
    {
      label: 'Membership Enquiries',
      value: counts.membership_enquiries ?? 0,
      icon: CreditCard,
      box: 'bg-[#FFF7F2] border-[#F04438]/25 text-[#F04438]',
      tab: 'membership-enquiries',
    },
    {
      label: 'Contact Enquiries',
      value: counts.contact_enquiries ?? 0,
      icon: MessageSquare,
      box: 'bg-[#F2F7FE] border-[#4A90E2]/30 text-[#4A90E2]',
      tab: 'contact-enquiries',
    },
    {
      label: 'New (Unread)',
      value: counts.new_enquiries ?? 0,
      icon: Sparkles,
      box: 'bg-[#FFF9EC] border-[#FFB547]/40 text-[#B7791F]',
      tab: 'membership-enquiries',
    },
    {
      label: 'Published Videos',
      value: `${counts.published_videos ?? 0} / 4`,
      icon: Video,
      box: 'bg-[#F1FAF4] border-[#4CAF78]/35 text-[#4CAF78]',
      tab: 'videos',
    },
  ];

  const contentStatuses = [
    { label: 'Active Membership Plans', value: counts.active_plans ?? 0, icon: CreditCard, tab: 'plans' },
    { label: 'Workout Categories', value: 6, icon: Layers, tab: 'workout-categories' },
    { label: 'Active Exercises', value: counts.active_exercises ?? 0, icon: Dumbbell, tab: 'exercises' },
    { label: 'Gym Equipment Items', value: counts.active_equipment ?? 0, icon: Flame, tab: 'equipment' },
    { label: 'Fitness Programs', value: counts.active_programs ?? 0, icon: Target, tab: 'programs' },
    { label: 'Supplement Guides', value: counts.published_supplements ?? 0, icon: Package, tab: 'supplements' },
    { label: 'Nutrition Articles', value: counts.published_nutrition ?? 0, icon: Activity, tab: 'nutrition' },
    { label: 'Gallery Photos', value: counts.published_gallery ?? 0, icon: Camera, tab: 'gallery' },
    { label: 'Published Coaches', value: counts.published_coaches ?? 0, icon: Users, tab: 'coaches' },
    {
      label: 'Street Address Confirmed',
      value: Number(settings?.address_confirmed) === 1 ? 'Yes' : 'Pending',
      icon: CheckCircle2,
      tab: 'settings',
    },
    { label: 'Total Enquiries', value: counts.total_enquiries ?? 0, icon: Inbox, tab: 'membership-enquiries' },
  ];

  return (
    <div className="space-y-6">
      {/* Live DB Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onNavigateTab(card.tab)}
              className="text-left rounded-3xl bg-white border border-[#E8EAF0] p-5 shadow-xs hover:border-[#F04438]/40 transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#5F6577]">
                  {card.label}
                </span>
                <span className={`flex h-9 w-9 items-center justify-center rounded-xl border ${card.box}`}>
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <div className="mt-3 font-display text-3xl font-extrabold text-[#191B24]">
                {card.value}
              </div>
            </button>
          );
        })}
      </div>

      {/* Content Status */}
      <div className="rounded-3xl bg-white border border-[#E8EAF0] p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-lg font-bold text-[#191B24]">
            Live Club Content Overview
          </h2>
          <Award className="h-5 w-5 text-[#FFB547]" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {contentStatuses.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => onNavigateTab(item.tab)}
                className="flex items-center justify-between rounded-2xl bg-[#FFF7F2] border border-[#E8EAF0] px-4 py-3 text-left hover:border-[#F04438]/35 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 text-[#F04438]" />
                  <span className="text-xs font-semibold text-[#191B24]">{item.label}</span>
                </div>
                <span className="font-display text-sm font-extrabold text-[#191B24]">{item.value}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Recent Submissions */}
      <div className="rounded-3xl bg-white border border-[#E8EAF0] p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#191B24]">
              Recent Enquiries
            </h2>
            <p className="text-xs text-[#5F6577]">
              Genuine membership and contact submissions from MySQL.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('membership-enquiries')}
            className="rounded-xl bg-[#FFF7F2] border border-[#F04438]/25 px-3.5 py-2 text-xs font-bold text-[#F04438] hover:bg-[#F04438] hover:text-white transition-colors cursor-pointer"
          >
            Open Enquiries
          </button>
        </div>

        {recent.length === 0 ? (
          <div className="rounded-2xl bg-[#F2F7FE] border border-[#4A90E2]/25 p-8 text-center text-sm text-[#5F6577]">
            No enquiries submitted yet. Visitor membership and contact forms appear here in real time.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="border-b border-[#E8EAF0] text-[11px] font-bold uppercase tracking-wider text-[#5F6577]">
                  <th className="py-3 pr-4">Ref</th>
                  <th className="py-3 pr-4">Type</th>
                  <th className="py-3 pr-4">Customer</th>
                  <th className="py-3 pr-4">Plan / Topic</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3">Submitted</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8EAF0] text-sm">
                {recent.map((row) => (
                  <tr key={`${row.enquiry_category}-${row.id}`}>
                    <td className="py-3 pr-4 font-mono text-xs font-bold text-[#F04438]">
                      {row.reference_number}
                    </td>
                    <td className="py-3 pr-4 capitalize text-xs font-semibold text-[#5F6577]">
                      {row.enquiry_category}
                    </td>
                    <td className="py-3 pr-4">
                      <div className="font-semibold text-[#191B24]">{row.customer_name}</div>
                      <div className="text-xs text-[#5F6577]">{row.mobile_number}</div>
                    </td>
                    <td className="py-3 pr-4 text-xs text-[#191B24]">
                      {row.plan_name_snapshot}
                      {row.plan_price_snapshot ? ` (${formatINR(row.plan_price_snapshot)})` : ''}
                    </td>
                    <td className="py-3 pr-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold capitalize ${
                          row.status === 'resolved'
                            ? 'bg-[#F1FAF4] text-[#2F7D4E] border border-[#4CAF78]/30'
                            : row.status === 'contacted'
                            ? 'bg-[#F2F7FE] text-[#2B6CB0] border border-[#4A90E2]/30'
                            : 'bg-[#FFF7F2] text-[#F04438] border border-[#F04438]/25'
                        }`}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="py-3 text-xs text-[#5F6577]">{row.created_at}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
