import React, { useEffect, useState } from 'react';
import { SectionHeading } from '../shared/SectionHeading';
import { ServiceCard } from '../services/ServiceCard';
import staticServicesData from '../../data/services.json';
import { ServiceItem } from '../../types';
import { catalogueApi } from '../../api/catalogue.api';
import { useRegion } from '../../context/RegionContext';

const UAE_CORE_SERVICES: ServiceItem[] = [
  {
    slug: 'corporate-tax-registration',
    title: 'UAE Corporate Tax Registration & Filing',
    shortDescription: 'Comprehensive Federal Tax Authority (FTA) corporate tax registration, 9% taxable profit returns, and transfer pricing documentation.',
    category: 'uae-tax',
    country: 'uae',
    icon: 'Building2',
    tagline: 'FTA EmaraTax Corporate Tax Registration & Statutory 9% Filing',
    overview: 'Complete corporate tax compliance under Federal Decree-Law No. 47 for mainland and freezone entities in UAE.',
    whyItMatters: 'Mandatory corporate tax registration avoids administrative penalties up to AED 10,000.',
    priceStarting: 'AED 1,499',
    deliverables: ['EmaraTax Corporate Tax Registration', 'Corporate Tax Return Filing', 'TRN Certificate'],
    faqs: [],
    offerings: [
      { title: 'FTA EmaraTax Registration & TRN issuance', description: 'Complete TRN setup and compliance filings' },
      { title: 'Corporate Tax Computation & Return Filing', description: 'Tax computation under Federal Decree-Law No. 47' },
      { title: 'Qualifying Free Zone Person (QFZP) Optimization', description: '0% free zone corporate tax structure review' },
    ],
  },
  {
    slug: 'vat-registration',
    title: 'UAE VAT Registration & Quarterly Filings',
    shortDescription: 'End-to-end 5% VAT compliance, statutory registration, periodic return filing, and input VAT recovery representation.',
    category: 'uae-vat',
    country: 'uae',
    icon: 'Receipt',
    tagline: '5% Standard Rate UAE VAT Registration, Return Filing & FTA Representation',
    overview: 'Full-cycle VAT services for businesses exceeding mandatory and voluntary threshold requirements.',
    whyItMatters: 'Timely filing protects against severe FTA late submission penalties.',
    priceStarting: 'AED 999',
    deliverables: ['VAT Registration Certificate', 'Quarterly VAT 201 Filing', 'Input VAT Audit Pack'],
    faqs: [],
    offerings: [
      { title: 'Mandatory & Voluntary VAT Registration', description: 'Turnkey VAT registration and certificate issuance' },
      { title: 'Quarterly VAT 201 Return Preparation', description: 'Periodic return submission and input tax optimization' },
      { title: 'FTA Audit Readiness & Reconsideration', description: 'Audit assistance and assessment representation' },
    ],
  },
  {
    slug: 'business-setup-mainland',
    title: 'UAE Mainland & Freezone Business Setup',
    shortDescription: 'Turnkey company incorporation across Dubai Economy (DED), Abu Dhabi DED, IFZA, Meydan, and DMCC freezones.',
    category: 'uae-setup',
    country: 'uae',
    icon: 'Layers',
    tagline: 'Dubai Mainland & Freezone Company Incorporation & Licensing',
    overview: 'Fast-track corporate establishment with license approval, MOA, investor visas, and bank accounts.',
    whyItMatters: 'Optimal jurisdiction selection maximizes foreign ownership and tax exemptions.',
    priceStarting: 'AED 4,999',
    deliverables: ['Commercial Trade License', 'Memorandum of Association (MOA)', 'Establishment Card'],
    faqs: [],
    offerings: [
      { title: 'Trade License Issuance & MOA Drafting', description: 'Complete trade license approval and documentation' },
      { title: 'Investor Visa & Emirates ID Processing', description: 'Residency visa facilitation for owners and staff' },
      { title: 'Corporate Bank Account Opening Assistance', description: 'Top tier UAE commercial bank account advisory' },
    ],
  },
  {
    slug: 'accounting-bookkeeping',
    title: 'UAE Accounting & IFRS Compliance',
    shortDescription: 'Cloud bookkeeping, monthly MIS reports, VAT-compliant invoicing, and FTA audit trail maintenance.',
    category: 'uae-accounting',
    country: 'uae',
    icon: 'Calculator',
    tagline: 'FTA-compliant Bookkeeping & Management Accounts in AED',
    overview: 'Professional cloud ledger maintenance, bank reconciliation, and year-end financial reporting.',
    whyItMatters: 'FTA requires 5 years of compliant financial records to be retained.',
    priceStarting: 'AED 1,199',
    deliverables: ['Monthly P&L & Balance Sheet', 'General Ledger Audit Trail', 'WPS Payroll Processing'],
    faqs: [],
    offerings: [
      { title: 'Monthly / Quarterly Management Accounts', description: 'Real-time ledger updates and cash flow reports' },
      { title: 'IFRS-compliant General Ledger Maintenance', description: 'Strict adherence to international reporting standards' },
      { title: 'WPS Payroll & Year-End Financial Statements', description: 'Wage Protection System and statutory reports' },
    ],
  },
];

export const ServicesGrid: React.FC = () => {
  const { region } = useRegion();
  const isUae = region === 'UAE';
  const defaultServices = isUae ? UAE_CORE_SERVICES : (staticServicesData as ServiceItem[]);
  const [services, setServices] = useState<ServiceItem[]>(defaultServices);

  useEffect(() => {
    let isMounted = true;
    const targetRegion = isUae ? 'uae' : 'india';
    
    // Reset immediately to match current region default
    setServices(isUae ? UAE_CORE_SERVICES : (staticServicesData as ServiceItem[]));

    catalogueApi.getServices({ region: targetRegion, limit: 4 }).then((res) => {
      if (!isMounted || !res?.services || res.services.length === 0) return;

      const dynamicServices = res.services;
      const baseList = isUae ? UAE_CORE_SERVICES : (staticServicesData as ServiceItem[]);
      const updated = baseList.map((staticItem) => {
        const match = dynamicServices.find((d) => d.slug === staticItem.slug);
        if (match) {
          const currencySymbol = isUae ? 'AED ' : '₹ ';
          return {
            ...staticItem,
            title: match.name || staticItem.title,
            shortDescription: match.short_description || staticItem.shortDescription,
            priceStarting: match.discount_price
              ? `${currencySymbol}${Number(match.discount_price).toLocaleString(isUae ? 'en-US' : 'en-IN')}`
              : match.base_price
                ? `${currencySymbol}${Number(match.base_price).toLocaleString(isUae ? 'en-US' : 'en-IN')}`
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
  }, [isUae]);

  return (
    <section id="services" className="py-20 sm:py-28 bg-white relative overflow-hidden">
      {/* Background ambient light */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] bg-amber-500/5 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <SectionHeading
          badge={isUae ? "UAE Practice Area Highlights" : "Our Core Practice Areas"}
          title={isUae ? "Specialized UAE" : "Specialized Financial &"}
          highlightedText={isUae ? "Tax & Corporate Solutions" : "Tax Advisory Solutions"}
          subtitle={
            isUae
              ? "Comprehensive FTA-compliant corporate tax, VAT registration, accounting, and business formation across Dubai and the UAE."
              : "Comprehensive, partner-led services engineered to simplify compliance, protect corporate assets, and maximize commercial valuation."
          }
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
            href={isUae ? "/uae" : "/india"}
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-slate-900 hover:bg-amber-500 hover:text-slate-950 text-white font-bold text-xs sm:text-sm transition-all shadow-md group"
          >
            <span>
              {isUae
                ? "Explore All 15 UAE Services Across Corporate Tax & VAT (AED)"
                : "Explore All 90 India Services Across GST, ITR & MCA (₹)"}
            </span>
            <span className="group-hover:translate-x-1 transition-transform">→</span>
          </a>
        </div>
      </div>
    </section>
  );
};

