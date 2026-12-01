import React, { Suspense, lazy, useEffect, useRef } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { ClientAuthProvider } from './context/ClientAuthContext';
import { RegionProvider } from './context/RegionContext';
import { trackPageView } from './utils/analytics';


// Core Public Layout & Home
import { Layout } from './components/layout/Layout';
import { Home } from './pages/Home';

// Lazy-loaded Public Pages
const About = lazy(() => import('./pages/About').then((m) => ({ default: m.About })));
const AllServicesPage = lazy(() => import('./pages/AllServicesPage').then((m) => ({ default: m.AllServicesPage })));
const RegionServicesPage = lazy(() => import('./pages/RegionServicesPage').then((m) => ({ default: m.RegionServicesPage })));
const ServiceDetailPage = lazy(() => import('./pages/ServiceDetailPage').then((m) => ({ default: m.ServiceDetailPage })));
const PricingPage = lazy(() => import('./pages/PricingPage').then((m) => ({ default: m.PricingPage })));
const TaxCalculator = lazy(() => import('./pages/TaxCalculator').then((m) => ({ default: m.TaxCalculator })));
const TrackStatus = lazy(() => import('./pages/TrackStatus').then((m) => ({ default: m.TrackStatus })));
const Contact = lazy(() => import('./pages/Contact').then((m) => ({ default: m.Contact })));
const NotFound = lazy(() => import('./pages/NotFound').then((m) => ({ default: m.NotFound })));
const LocationHubPage = lazy(() => import('./pages/LocationHubPage').then((m) => ({ default: m.LocationHubPage })));
const LocationServicePage = lazy(() => import('./pages/LocationServicePage').then((m) => ({ default: m.LocationServicePage })));

// Lazy-loaded Client Portal Components & Pages
const ClientProtectedRoute = lazy(() => import('./components/portal/ClientProtectedRoute').then((m) => ({ default: m.ClientProtectedRoute })));
const ClientLayout = lazy(() => import('./components/portal/ClientLayout').then((m) => ({ default: m.ClientLayout })));
const ClientLogin = lazy(() => import('./pages/portal/ClientLogin').then((m) => ({ default: m.ClientLogin })));
const ClientRegister = lazy(() => import('./pages/portal/ClientRegister').then((m) => ({ default: m.ClientRegister })));
const ForgotPassword = lazy(() => import('./pages/portal/ForgotPassword').then((m) => ({ default: m.ForgotPassword })));
const ClientDashboard = lazy(() => import('./pages/portal/ClientDashboard').then((m) => ({ default: m.ClientDashboard })));
const ClientApplications = lazy(() => import('./pages/portal/ClientApplications').then((m) => ({ default: m.ClientApplications })));
const ClientApplicationDetail = lazy(() => import('./pages/portal/ClientApplicationDetail').then((m) => ({ default: m.ClientApplicationDetail })));
const ClientDocuments = lazy(() => import('./pages/portal/ClientDocuments').then((m) => ({ default: m.ClientDocuments })));
const ClientInvoices = lazy(() => import('./pages/portal/ClientInvoices').then((m) => ({ default: m.ClientInvoices })));
const ClientProfile = lazy(() => import('./pages/portal/ClientProfile').then((m) => ({ default: m.ClientProfile })));

// Accessible, smooth loading skeleton fallback
const PageLoadingFallback: React.FC = () => (
  <div className="min-h-[60vh] flex items-center justify-center p-8 bg-slate-50/50" role="status" aria-label="Loading page content">
    <div className="flex flex-col items-center gap-3">
      <div className="w-10 h-10 rounded-full border-3 border-amber-500 border-t-transparent animate-spin" />
      <span className="text-xs font-semibold text-slate-500 tracking-wide">Loading ANS Services...</span>
    </div>
  </div>
);

/**
 * Fires Meta Pixel PageView on client-side route transitions without
 * duplicating the initial PageView triggered by index.html.
 */
const MetaPixelPageTracker: React.FC = () => {
  const { pathname, search } = useLocation();
  const lastTrackedRouteRef = useRef(`${pathname}${search}`);

  useEffect(() => {
    const currentRoute = `${pathname}${search}`;
    if (currentRoute === lastTrackedRouteRef.current) {
      return;
    }
    lastTrackedRouteRef.current = currentRoute;
    trackPageView();
  }, [pathname, search]);

  return null;
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <MetaPixelPageTracker />
      <RegionProvider>
        <ToastProvider>
          <ClientAuthProvider>
          <Suspense fallback={<PageLoadingFallback />}>
            <Routes>
              {/* Public Website Routes */}
              <Route path="/" element={<Layout />}>
                <Route index element={<Home />} />
                <Route path="about" element={<About />} />

                {/* Dynamic Service Routes */}
                <Route path="services" element={<AllServicesPage />} />
                <Route path="india" element={<RegionServicesPage region="INDIA" />} />
                <Route path="uae" element={<RegionServicesPage region="UAE" />} />

                {/* Dedicated Local SEO Location Hubs & Service Routes */}
                <Route path="delhi" element={<LocationHubPage location="delhi" />} />
                <Route path="delhi/:slug" element={<LocationServicePage location="delhi" />} />
                <Route path="dubai" element={<LocationHubPage location="dubai" />} />
                <Route path="dubai/:slug" element={<LocationServicePage location="dubai" />} />

                {/* Dynamic Individual Service Routes */}
                <Route path="india/:slug" element={<ServiceDetailPage region="INDIA" />} />
                <Route path="uae/:slug" element={<ServiceDetailPage region="UAE" />} />

                {/* Permanent Redirects for Old/Legacy URLs */}
                <Route path="gst-service" element={<Navigate to="/india/gst-registration" replace />} />
                <Route path="gst-service/*" element={<Navigate to="/india/gst-registration" replace />} />
                <Route path="gst-registration" element={<Navigate to="/india/gst-registration" replace />} />
                <Route path="ServicePage" element={<Navigate to="/services" replace />} />
                <Route path="servicepage" element={<Navigate to="/services" replace />} />

                {/* Legacy Route Compatibility */}
                <Route path="services/:slug" element={<ServiceDetailPage region="INDIA" />} />

                <Route path="calculator" element={<TaxCalculator />} />
                <Route path="pricing" element={<PricingPage />} />
                <Route path="track" element={<TrackStatus />} />
                <Route path="contact" element={<Contact />} />
                <Route path="*" element={<NotFound />} />
              </Route>

              {/* Client Portal Public Auth Routes */}
              <Route path="/portal/login" element={<ClientLogin />} />
              <Route path="/portal/register" element={<ClientRegister />} />
              <Route path="/portal/forgot-password" element={<ForgotPassword />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />

              {/* Client Portal Aliases (SOM requirements) */}
              <Route path="/client-portal" element={<Navigate to="/portal" replace />} />
              <Route path="/client-portal/*" element={<Navigate to="/portal" replace />} />

              {/* Protected Client Self-Service Portal */}
              <Route
                path="/portal"
                element={
                  <ClientProtectedRoute>
                    <ClientLayout />
                  </ClientProtectedRoute>
                }
              >
                <Route index element={<ClientDashboard />} />
                <Route path="applications" element={<ClientApplications />} />
                <Route path="applications/:id" element={<ClientApplicationDetail />} />
                <Route path="documents" element={<ClientDocuments />} />
                <Route path="invoices" element={<ClientInvoices />} />
                <Route path="profile" element={<ClientProfile />} />
              </Route>
            </Routes>
          </Suspense>
        </ClientAuthProvider>
        </ToastProvider>
      </RegionProvider>
    </BrowserRouter>
  );
};

export default App;
