import React from 'react';
import { SEO } from '../components/shared/SEO';
import { Hero } from '../components/home/Hero';
import { ServicesGrid } from '../components/home/ServicesGrid';
import { ProcessTimeline } from '../components/home/ProcessTimeline';
import { HomePricing } from '../components/home/HomePricing';
import { TrustSection } from '../components/home/TrustSection';
import { StatsBar } from '../components/home/StatsBar';
import { Testimonials } from '../components/home/Testimonials';
import { HomeFaq } from '../components/home/HomeFaq';
import { HomeContact } from '../components/home/HomeContact';

export const Home: React.FC = () => {
  return (
    <>
      <SEO
        title="ANS Tax Consultancy | Tax & Accounting Services in India & Dubai"
        description="ANS Tax Consultancy provides professional GST, Income Tax (ITR), Company Incorporation, and UAE Corporate Tax compliance services with 100% transparent fee governance."
        keywords="ANS Tax Consultancy, Tax Consultancy, Income Tax, GST Registration, GST Filing, Private Limited Incorporation, Dubai Corporate Tax, UAE VAT 201, Virtual CFO"
        canonicalPath=""
      />
      {/* 1. Main Offer */}
      <Hero />

      {/* 2. Popular Services (Top 12 Highest-Priority Services) */}
      <ServicesGrid />

      {/* 3. How the Process Works (4-Phase Methodology) */}
      <ProcessTimeline />

      {/* 4. Starting Prices & Retainer Packages */}
      <HomePricing />

      {/* 5. Why Clients Can Trust the Business */}
      <TrustSection />
      <StatsBar />

      {/* 6. Client Reviews */}
      <Testimonials />

      {/* 7. Common Questions (FAQs) */}
      <HomeFaq />

      {/* 8. Contact Options (Fullwidth Form, Call, WhatsApp, Locations) */}
      <HomeContact />
    </>
  );
};

export default Home;
