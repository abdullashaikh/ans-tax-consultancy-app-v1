import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Header } from './Header';
import { Footer } from './Footer';
import { ScrollToTop } from './ScrollToTop';
import { ConsultationModal } from '../shared/ConsultationModal';
import { RegionSelectorModal } from '../shared/RegionSelectorModal';
import { MobileStickyActionBar } from './MobileStickyActionBar';
import { DesktopFloatingContact } from './DesktopFloatingContact';

export const Layout: React.FC = () => {
  const [isConsultOpen, setIsConsultOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc] text-slate-900 selection:bg-amber-400/30 selection:text-amber-900 relative">
      <ScrollToTop />
      
      {/* Persistent Navigation Header */}
      <Header />

      {/* Main Page Body (offset for fixed header, pb-16 on mobile for sticky action bar) */}
      <main id="main-content" tabIndex={-1} className="flex-grow pt-16 md:pt-24 pb-16 sm:pb-0 bg-[#f8fafc] focus:outline-none">
        <Outlet />
      </main>

      {/* Persistent Global Footer */}
      <Footer />

      {/* Mobile Bottom Sticky Action Bar (Call, WhatsApp, Consultation) */}
      <MobileStickyActionBar />

      {/* Desktop Floating Action Widget (WhatsApp & Email Hotline) */}
      <DesktopFloatingContact />

      {/* Global Consultation Modal */}
      <ConsultationModal
        isOpen={isConsultOpen}
        onClose={() => setIsConsultOpen(false)}
      />

      {/* First-Visit Region Selector Modal */}
      <RegionSelectorModal />
    </div>
  );
};
