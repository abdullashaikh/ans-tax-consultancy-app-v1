import React, { useEffect, useState } from 'react';
import { SectionHeading } from '../shared/SectionHeading';
import { ServiceCard } from '../services/ServiceCard';
import staticServicesData from '../../data/services.json';
import { ServiceItem } from '../../types';
import { catalogueApi } from '../../api/catalogue.api';

export const ServicesGrid: React.FC = () => {
  const [services, setServices] = useState<ServiceItem[]>(staticServicesData as ServiceItem[]);

  useEffect(() => {
    let isMounted = true;
    catalogueApi.getServices({ featured: true }).then((res) => {
      if (!isMounted || !res?.services || res.services.length === 0) return;

      const dynamicServices = res.services;
      const updated = (staticServicesData as ServiceItem[]).map((staticItem) => {
        const match = dynamicServices.find((d) => d.slug === staticItem.slug);
        if (match) {
          return {
            ...staticItem,
            title: match.name || staticItem.title,
            shortDescription: match.short_description || staticItem.shortDescription,
            priceStarting: match.discount_price
              ? `₹ ${Number(match.discount_price).toLocaleString('en-IN')}`
              : match.base_price
                ? `₹ ${Number(match.base_price).toLocaleString('en-IN')}`
                : staticItem.priceStarting,
          };
        }
        return staticItem;
      });
      setServices(updated);
    }).catch(() => {
      // Retain fallback
    });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section id="services" className="py-20 sm:py-28 bg-white relative overflow-hidden">
      {/* Background ambient light */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] bg-amber-500/5 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <SectionHeading
          badge="Our Core Practice Areas"
          title="Specialized Financial &"
          highlightedText="Tax Advisory Solutions"
          subtitle="Comprehensive, partner-led services engineered to simplify compliance, protect corporate assets, and maximize commercial valuation."
          align="center"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {services.map((service, index) => (
            <ServiceCard key={service.slug} service={service} index={index} />
          ))}
        </div>

        {/* View Complete Catalogue CTA */}
        <div className="mt-12 text-center">
          <a
            href="/services"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-slate-900 hover:bg-amber-500 hover:text-slate-950 text-white font-bold text-xs sm:text-sm transition-all shadow-md group"
          >
            <span>Explore All 105+ Services Across India & UAE Practice</span>
            <span className="group-hover:translate-x-1 transition-transform">→</span>
          </a>
        </div>
      </div>
    </section>
  );
};
