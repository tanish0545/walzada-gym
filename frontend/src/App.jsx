import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { SiteDataProvider } from './context/SiteDataContext';
import { AuthProvider } from './context/AuthContext';
import ErrorBoundary from './components/ErrorBoundary';
import PublicLayout from './layouts/PublicLayout';
import HomePage from './pages/HomePage';

const MembershipPage = lazy(() => import('./pages/MembershipPage'));
const ProgramsPage = lazy(() => import('./pages/ProgramsPage'));
const EquipmentPage = lazy(() => import('./pages/EquipmentPage'));
const GoalsPage = lazy(() => import('./pages/GoalsPage'));
const WorkoutGuidePage = lazy(() => import('./pages/WorkoutGuidePage'));
const NutritionPage = lazy(() => import('./pages/NutritionPage'));
const CoachesPage = lazy(() => import('./pages/CoachesPage'));
const MediaGalleryPage = lazy(() => import('./pages/MediaGalleryPage'));
const VideosPage = lazy(() => import('./pages/VideosPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const RulesPage = lazy(() => import('./pages/RulesPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const PrivacyPolicyPage = lazy(() => import('./pages/PrivacyPolicyPage'));
const TermsPage = lazy(() => import('./pages/TermsPage'));
const AdminLoginPage = lazy(() => import('./pages/admin/AdminLoginPage'));
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage'));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function PageFallback() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center bg-white">
      <div className="inline-flex items-center gap-2.5 rounded-2xl bg-[#FFF7F2] border border-[#E8EAF0] px-5 py-3 text-sm font-semibold text-[#191B24]">
        <span className="h-2.5 w-2.5 rounded-full bg-[#F04438] animate-pulse" />
        Loading section...
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <SiteDataProvider>
          <AuthProvider>
            <BrowserRouter>
              <ScrollToTop />
              <Suspense fallback={<PageFallback />}>
                <Routes>
                  <Route element={<PublicLayout />}>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/membership" element={<MembershipPage />} />
                    <Route path="/programs" element={<ProgramsPage />} />
                    <Route path="/equipment" element={<EquipmentPage />} />
                    <Route path="/goals" element={<GoalsPage />} />
                    <Route path="/transformation" element={<Navigate to="/goals" replace />} />
                    <Route path="/workout-guide" element={<WorkoutGuidePage />} />
                    <Route path="/workout-guide/:slug" element={<WorkoutGuidePage />} />
                    <Route path="/nutrition" element={<NutritionPage />} />
                    <Route path="/coaches" element={<CoachesPage />} />
                    <Route path="/media" element={<MediaGalleryPage />} />
                    <Route path="/gallery" element={<MediaGalleryPage />} />
                    <Route path="/videos" element={<VideosPage />} />
                    <Route path="/about" element={<AboutPage />} />
                    <Route path="/rules" element={<RulesPage />} />
                    <Route path="/contact" element={<ContactPage />} />
                    <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
                    <Route path="/terms" element={<TermsPage />} />
                  </Route>

                  <Route path="/admin" element={<Navigate to="/admin/login" replace />} />
                  <Route path="/admin/login" element={<AdminLoginPage />} />
                  <Route path="/admin/dashboard" element={<AdminDashboardPage />} />

                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Suspense>
            </BrowserRouter>
          </AuthProvider>
        </SiteDataProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
