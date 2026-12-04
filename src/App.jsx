import React, { Suspense, lazy, useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { LangProvider } from './context/LangContext';
import { SettingsProvider } from './context/SettingsContext';
import AnnouncementBar from './components/AnnouncementBar';
import Navbar from './components/Navbar';
import FooterNav from './components/FooterNav';
import SeoManager from './components/SeoManager';
import PwaInstallBanner from './components/PwaInstallBanner';
import HomePage from './pages/HomePage';

const BridalPage = lazy(() => import('./pages/BridalPage'));
const ServicesPage = lazy(() => import('./pages/ServicesPage'));
const GalleryPage = lazy(() => import('./pages/GalleryPage'));
const BookPage = lazy(() => import('./pages/BookPage'));
const ReviewsPage = lazy(() => import('./pages/ReviewsPage'));
const AdminPage = lazy(() => import('./pages/AdminPage'));
const StaffPage = lazy(() => import('./pages/StaffPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

export default function App() {
  const [curtainVisible, setCurtainVisible] = useState(true);
  const [preselectedLook, setPreselectedLook] = useState(null);
  const [selectedArtist, setSelectedArtist] = useState('Riya Sen');
  const [adminRefresh, setAdminRefresh] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setCurtainVisible(false), 1600);
    return () => clearTimeout(timer);
  }, []);

  const handleSelectLookForBooking = (lookData) => {
    setPreselectedLook({ ...lookData, _ts: Date.now() });
  };

  const handleBookGroom = (gp) => {
    setSelectedArtist('Arjun Mehta');
    setPreselectedLook({ packageName: 'Groom Package', price: gp.price, _ts: Date.now() });
  };

  const handleBookNail = (nail) => {
    setPreselectedLook({
      packageName: 'Party Makeup',
      price: nail?.price || 1499,
      customNote: nail?.name || 'Custom Bridal Gel Extensions',
      _ts: Date.now(),
    });
  };

  const triggerAdminRefresh = () => setAdminRefresh((n) => n + 1);

  return (
    <SettingsProvider>
    <LangProvider>
      <BrowserRouter>
        <SeoManager />
        <ScrollToTop />
        <div className="min-h-screen flex flex-col bg-[#F5F5F7] text-[#111111] relative overflow-x-clip">
          {curtainVisible && (
            <div className="fixed inset-0 z-50 pointer-events-none flex overflow-hidden" aria-hidden="true">
              {/* Logo is split across the two curtain halves and re-joins at the centre line */}
              <div className="curtain-left relative w-1/2 h-full overflow-hidden bg-[#0B0B0D] border-r border-[#C59B38]/30 shadow-[12px_0_40px_rgba(0,0,0,0.35)]">
                <img
                  src="/images/zovi-logo.png"
                  alt=""
                  className="absolute top-1/2 -translate-y-1/2 right-[calc(min(340px,70vw)/-2)] w-[min(340px,70vw)] h-auto select-none"
                />
              </div>
              <div className="curtain-right relative w-1/2 h-full overflow-hidden bg-[#0B0B0D] border-l border-[#C59B38]/30 shadow-[-12px_0_40px_rgba(0,0,0,0.35)]">
                <img
                  src="/images/zovi-logo.png"
                  alt=""
                  className="absolute top-1/2 -translate-y-1/2 left-[calc(min(340px,70vw)/-2)] w-[min(340px,70vw)] h-auto select-none"
                />
              </div>
            </div>
          )}

          <AnnouncementBar />
          <Navbar />

          <main className="flex-1">
            <Suspense
              fallback={
                <div className="min-h-[60vh] flex items-center justify-center text-xs uppercase tracking-[0.2em] text-[#111111]/55">
                  Loading Zovi Atelier...
                </div>
              }
            >
              <Routes>
                <Route
                  path="/"
                  element={
                    <HomePage
                      preselectedLook={preselectedLook}
                      selectedArtist={selectedArtist}
                      onSelectLookForBooking={handleSelectLookForBooking}
                      onChooseArtist={setSelectedArtist}
                      onBookGroom={handleBookGroom}
                      onBookingSuccess={triggerAdminRefresh}
                    />
                  }
                />
                <Route
                  path="/bridal"
                  element={
                    <BridalPage
                      onSelectLookForBooking={handleSelectLookForBooking}
                      onJourneyUpdate={triggerAdminRefresh}
                    />
                  }
                />
                <Route
                  path="/services"
                  element={
                    <ServicesPage
                      selectedArtist={selectedArtist}
                      onChooseArtist={setSelectedArtist}
                      onBookGroom={handleBookGroom}
                      onBookNail={handleBookNail}
                      onTokenBooked={triggerAdminRefresh}
                    />
                  }
                />
                <Route path="/gallery" element={<GalleryPage />} />
                <Route
                  path="/book"
                  element={
                    <BookPage
                      preselectedLook={preselectedLook}
                      selectedArtist={selectedArtist}
                      onBookingSuccess={triggerAdminRefresh}
                    />
                  }
                />
                <Route path="/reviews" element={<ReviewsPage />} />
                <Route path="/admin" element={<AdminPage refreshTrigger={adminRefresh} />} />
                <Route path="/staff" element={<StaffPage />} />
                <Route path="/contact" element={<ContactPage />} />
              </Routes>
            </Suspense>
          </main>

          <FooterNav />
          <PwaInstallBanner />
        </div>
      </BrowserRouter>
    </LangProvider>
    </SettingsProvider>
  );
}
