import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Apple,
  Camera,
  CreditCard,
  Dumbbell,
  ExternalLink,
  Image as ImageIcon,
  Inbox,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  Settings,
  Target,
  Users,
  Video,
  Wrench,
  X,
} from 'lucide-react';
import SeoHead from '../../components/SeoHead';
import BrandLogo from '../../components/BrandLogo';
import { useAuth } from '../../context/AuthContext';
import { useSiteData } from '../../context/SiteDataContext';
import { api } from '../../services/api';
import OverviewTab from './tabs/OverviewTab';
import SettingsTab from './tabs/SettingsTab';
import PlansTab from './tabs/PlansTab';
import EnquiriesTab from './tabs/EnquiriesTab';
import WorkoutCategoriesTab from './tabs/WorkoutCategoriesTab';
import WorkoutsTab from './tabs/WorkoutsTab';
import EquipmentTab from './tabs/EquipmentTab';
import ProgramsTab from './tabs/ProgramsTab';
import SupplementsTab from './tabs/SupplementsTab';
import NutritionTab from './tabs/NutritionTab';
import GalleryTab from './tabs/GalleryTab';
import VideosTab from './tabs/VideosTab';
import CoachesTab from './tabs/CoachesTab';
import MediaTab from './tabs/MediaTab';

const ADMIN_TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, color: '#EF4444' },
  { id: 'settings', label: 'Website Settings', icon: Settings, color: '#4A90E2' },
  { id: 'plans', label: 'Membership Plans', icon: CreditCard, color: '#319B70' },
  { id: 'membership-enquiries', label: 'Membership Enquiries', icon: Inbox, color: '#EF4444' },
  { id: 'workout-categories', label: 'Workout Categories', icon: Layers, color: '#FF8A50' },
  { id: 'exercises', label: 'Exercise Management', icon: Dumbbell, color: '#EF4444' },
  { id: 'equipment', label: 'Equipment Management', icon: Wrench, color: '#18212F' },
  { id: 'programs', label: 'Fitness Programs', icon: Target, color: '#EF4444' },
  { id: 'supplements', label: 'Supplement Products', icon: Package, color: '#FF8A50' },
  { id: 'nutrition', label: 'Nutrition Articles', icon: Apple, color: '#319B70' },
  { id: 'coaches', label: 'Coach Profiles', icon: Users, color: '#FF8A50' },
  { id: 'gallery', label: 'Photo Gallery', icon: Camera, color: '#319B70' },
  { id: 'videos', label: 'Training Videos', icon: Video, color: '#4A90E2' },
  { id: 'contact-enquiries', label: 'Contact Enquiries', icon: MessageSquare, color: '#4A90E2' },
  { id: 'media', label: 'Media Library', icon: ImageIcon, color: '#319B70' },
];

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const { admin, checking, logout } = useAuth();
  const { settings, refreshSiteData } = useSiteData();

  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dashboard, setDashboard] = useState(null);

  const loadDashboard = useCallback(async () => {
    try {
      const res = await api.getAdminDashboard();
      setDashboard(res.data);
    } catch {
      // handled cleanly by auth guard if unauthorized
    }
  }, []);

  useEffect(() => {
    if (!checking) {
      if (!admin || Number(admin.must_change_password) === 1) {
        navigate('/admin/login', { replace: true });
      } else {
        loadDashboard();
      }
    }
  }, [admin, checking, navigate, loadDashboard]);

  const handleSiteChanged = async () => {
    await Promise.all([refreshSiteData(), loadDashboard()]);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  if (checking || !admin || Number(admin.must_change_password) === 1) {
    return (
      <div className="min-h-screen bg-[#FFF7F2] flex items-center justify-center text-sm text-[#5F6577]">
        Verifying administrator session...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFF7F2] text-[#191B24] flex flex-col">
      <SeoHead title="Admin Dashboard" description="Walzade Health & Fitness Club administration panel." />

      {/* Light Top Bar */}
      <header className="sticky top-0 z-30 bg-white border-b border-[#E8EAF0] px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSidebarOpen((s) => !s)}
            aria-label="Toggle admin navigation"
            className="lg:hidden flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFF7F2] border border-[#E8EAF0] text-[#191B24] cursor-pointer"
          >
            {sidebarOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
          <BrandLogo compact />
          <div className="hidden sm:block">
            <div className="font-display text-sm font-extrabold text-[#191B24]">Club Admin Panel</div>
            <div className="text-[11px] text-[#5F6577]">{admin.email}</div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            to="/"
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#F2F7FE] border border-[#4A90E2]/30 px-3.5 py-2 text-xs font-bold text-[#191B24] hover:border-[#4A90E2]"
          >
            View Live Site <ExternalLink className="h-3.5 w-3.5 text-[#4A90E2]" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFF7F2] border border-[#F04438]/25 px-3.5 py-2 text-xs font-bold text-[#F04438] hover:bg-[#F04438] hover:text-white transition-colors cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign Out
          </button>
        </div>
      </header>

      <div className="flex-1 flex">
        {/* Light Sidebar with All Admin Modules */}
        <aside
          className={`${
            sidebarOpen ? 'fixed inset-y-0 left-0 top-16 z-20 block w-64 shadow-xl' : 'hidden'
          } lg:static lg:block lg:w-64 shrink-0 bg-white border-r border-[#E5E7EB] p-4`}
        >
          <nav className="space-y-1">
            {ADMIN_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#FFF7F2] text-[#F04438] border border-[#F04438]/25 shadow-2xs'
                      : 'text-[#5F6577] hover:bg-[#F8F9FC] hover:text-[#191B24]'
                  }`}
                >
                  <Icon
                    className="h-4 w-4 shrink-0"
                    style={{ color: isActive ? '#F04438' : tab.color }}
                  />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Workspace */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto overflow-x-hidden">
          {activeTab === 'overview' && (
            <OverviewTab
              dashboard={dashboard}
              settings={settings}
              onNavigateTab={(t) => setActiveTab(t)}
            />
          )}
          {activeTab === 'settings' && (
            <SettingsTab initialSettings={settings} onUpdated={handleSiteChanged} />
          )}
          {activeTab === 'plans' && <PlansTab onSiteChanged={handleSiteChanged} />}
          {activeTab === 'membership-enquiries' && (
            <EnquiriesTab key="membership-enq" fixedType="membership" onSiteChanged={handleSiteChanged} />
          )}
          {activeTab === 'workout-categories' && (
            <WorkoutCategoriesTab onSiteChanged={handleSiteChanged} />
          )}
          {activeTab === 'exercises' && <WorkoutsTab onSiteChanged={handleSiteChanged} />}
          {activeTab === 'equipment' && <EquipmentTab onSiteChanged={handleSiteChanged} />}
          {activeTab === 'programs' && <ProgramsTab onSiteChanged={handleSiteChanged} />}
          {activeTab === 'supplements' && <SupplementsTab onSiteChanged={handleSiteChanged} />}
          {activeTab === 'nutrition' && <NutritionTab onSiteChanged={handleSiteChanged} />}
          {activeTab === 'gallery' && <GalleryTab onSiteChanged={handleSiteChanged} />}
          {activeTab === 'videos' && <VideosTab onSiteChanged={handleSiteChanged} />}
          {activeTab === 'coaches' && <CoachesTab onSiteChanged={handleSiteChanged} />}
          {activeTab === 'media' && <MediaTab settings={settings} onSiteChanged={handleSiteChanged} />}
          {activeTab === 'contact-enquiries' && (
            <EnquiriesTab key="contact-enq" fixedType="contact" onSiteChanged={handleSiteChanged} />
          )}
        </main>
      </div>
    </div>
  );
}
