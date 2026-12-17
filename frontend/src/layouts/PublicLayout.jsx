import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AlertCircle, RefreshCw, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import FloatingWhatsApp from '../components/FloatingWhatsApp';
import MembershipModal from '../components/MembershipModal';
import ErrorBoundary from '../components/ErrorBoundary';
import { useSiteData } from '../context/SiteDataContext';

export default function PublicLayout() {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const { apiError, loading, refreshSiteData } = useSiteData();
  const location = useLocation();
  const reduced = useReducedMotion();

  const openJoinModal = (plan = null) => {
    setSelectedPlan(plan);
    setModalOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#18212F]">
      <Navbar onJoinClick={() => openJoinModal(null)} />

      {!loading && apiError && !bannerDismissed && (
        <div
          role="status"
          className="bg-[#FFF9F5] border-b border-[#EF4444]/20 px-4 py-2.5 text-xs text-[#18212F]"
        >
          <div className="mx-auto max-w-7xl flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-[#EF4444] shrink-0" />
              <span>
                Live server connection unavailable — showing verified baseline club info. Dynamic updates &amp; enquiry submission require backend availability.
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={refreshSiteData}
                className="inline-flex items-center gap-1 rounded-lg bg-white border border-[#E5E7EB] px-2.5 py-1 font-bold text-[#18212F] hover:border-[#EF4444] cursor-pointer"
              >
                <RefreshCw className="h-3 w-3" /> Retry
              </button>
              <button
                type="button"
                onClick={() => setBannerDismissed(true)}
                aria-label="Dismiss offline notice"
                className="p-1 text-[#697386] hover:text-[#18212F] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="flex-1">
        <ErrorBoundary>
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={reduced ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            >
              <Outlet context={{ openJoinModal }} />
            </motion.div>
          </AnimatePresence>
        </ErrorBoundary>
      </main>

      <Footer />
      <FloatingWhatsApp />
      <MembershipModal
        isOpen={modalOpen}
        initialPlan={selectedPlan}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}
