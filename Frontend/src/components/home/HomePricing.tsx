import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle2, ArrowRight, Receipt, Sparkles } from 'lucide-react';
import { useRegion } from '../../context/RegionContext';
import { SectionHeading } from '../shared/SectionHeading';

export const HomePricing: React.FC = () => {
  const { region } = useRegion();
  const isIndia = region === 'INDIA' || !region;

  const indiaPackages = [
    {
      title: 'GST Compliance & Returns',
      badge: 'Most Popular',
      price: '₹999',
      period: '/month',
      desc: 'Complete monthly GSTR-1, GSTR-3B filings with ITC 2B reconciliation & notice protection.',
      features: [
        'Monthly GSTR-1 & GSTR-3B Return Filing',
        'Auto 2B Input Tax Credit Reconciliation',
        'Sales & Purchase Invoicing Audit',
        'GST Portal Notice Review',
      ],
      link: '/india/gst-return-filing',
    },
    {
      title: 'Individual & Business ITR',
      badge: 'Fast Turnaround',
      price: '₹1,499',
      period: '/filing',
      desc: 'Form 16, capital gains, freelance, business (44AD), and crypto income tax computation.',
      features: [
        'ITR-1, ITR-2, ITR-3 & ITR-4 Computation',
        'AIS / TIS / 26AS Tax Credit Matching',
        'Maximum Deductions (80C, 80D, 80G)',
        'E-Verification & Instant ITR-V Acknowledgment',
      ],
      link: '/india/itr-filing-salaried',
    },
    {
      title: 'Private Limited Incorporation',
      badge: 'All-Inclusive Setup',
      price: '₹4,799',
      period: 'one-time',
      desc: 'SPICe+ Part A & B incorporation, 2 DSCs, DIN, MOA, AOA, PAN, TAN & Bank A/C assistance.',
      features: [
        'Name Approval (RUN) & SPICe+ MCA Filing',
        '2 Class 3 Digital Signatures (DSC)',
        'Drafting MOA, AOA & Incorporation COI',
        'PAN, TAN, EPFO, ESIC & Current Account Support',
      ],
      link: '/india/private-limited-company',
    },
  ];

  const uaePackages = [
    {
      title: 'UAE Corporate Tax Return (9%)',
      badge: 'FTA Compliant',
      price: 'AED 2,499',
      period: 'annual return',
      desc: 'IFRS taxable net income computation, small business relief filing, and EmaraTax portal submission.',
      features: [
        'Corporate Tax Registration & TRN Audit',
        'Taxable Net Income & Exemption Calculation',
        'Small Business Relief (Art. 21) Evaluation',
        'Official FTA EmaraTax Return Filing',
      ],
      link: '/uae/corporate-tax-return',
    },
    {
      title: 'UAE VAT 201 Quarterly Filing',
      badge: 'Quarterly Retainer',
      price: 'AED 1,199',
      period: '/quarter',
      desc: 'Quarterly output vs input VAT 5% reconciliation, FTA invoice auditing, and timely submission.',
      features: [
        'Quarterly VAT 201 Return Preparation',
        'Input VAT Claim & Zero-Rate Verification',
        'Reverse Charge Mechanism (RCM) Accounting',
        'Zero Penalty On-Time Filing Guarantee',
      ],
      link: '/uae/vat-return-filing',
    },
    {
      title: 'UAE Freezone & Mainland Setup',
      badge: 'End-to-End Setup',
      price: 'AED 4,999',
      period: 'professional fee',
      desc: 'Trade license structuring, MOA drafting, investor visa coordination, and corporate bank assistance.',
      features: [
        'Freezone / Mainland Jurisdiction Advisory',
        'Trade License & Activity Approvals',
        'Establishment Card & Investor Visa Assistance',
        'WPS Payroll & Bank Account Guidance',
      ],
      link: '/uae/freezone-company-formation',
    },
  ];

  const packages = isIndia ? indiaPackages : uaePackages;

  return (
    <section id="pricing-highlights" className="py-16 sm:py-24 bg-white border-t border-slate-200 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <SectionHeading
          badge="Transparent Pricing"
          title="Predictable Professional Fees"
          highlightedText="Zero Hidden Surcharges"
          subtitle="Fixed starting prices for standard filings and retainers. Government statutory fees, stamp duties, and DSCs are itemized separately."
          align="center"
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 mt-10 sm:mt-14">
          {packages.map((pkg, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: idx * 0.1 }}
              className={`rounded-3xl p-6 sm:p-8 flex flex-col justify-between transition-all duration-300 relative ${
                idx === 0
                  ? 'bg-slate-900 text-white shadow-xl shadow-slate-900/20 ring-2 ring-amber-400/40'
                  : 'bg-slate-50 border border-slate-200/90 hover:border-amber-400 hover:bg-white hover:shadow-xl'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-4">
                <span
                  className={`px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider ${
                    idx === 0
                      ? 'bg-amber-400 text-slate-950 shadow-sm'
                      : 'bg-amber-100 text-amber-900'
                  }`}
                >
                  {pkg.badge}
                </span>
                <span className={`text-xs font-semibold ${idx === 0 ? 'text-slate-400' : 'text-slate-500'}`}>
                  {isIndia ? '🇮🇳 India Practice' : '🇦🇪 UAE Practice'}
                </span>
              </div>

              <div>
                <h3 className={`text-lg sm:text-xl font-black mb-2 ${idx === 0 ? 'text-white' : 'text-slate-900'}`}>
                  {pkg.title}
                </h3>
                <p className={`text-xs leading-relaxed mb-6 font-normal ${idx === 0 ? 'text-slate-300' : 'text-slate-600'}`}>
                  {pkg.desc}
                </p>

                <div className="mb-6 pb-6 border-b border-slate-200/60 flex items-baseline gap-1.5">
                  <span className={`text-3xl sm:text-4xl font-black font-mono tracking-tight ${idx === 0 ? 'text-amber-400' : 'text-slate-900'}`}>
                    {pkg.price}
                  </span>
                  <span className={`text-xs font-bold ${idx === 0 ? 'text-slate-400' : 'text-slate-500'}`}>
                    {pkg.period}
                  </span>
                </div>

                <ul className="space-y-3 mb-8 text-xs font-medium">
                  {pkg.features.map((feat, fIdx) => (
                    <li key={fIdx} className="flex items-start gap-2.5">
                      <CheckCircle2 className={`w-4 h-4 shrink-0 mt-0.5 ${idx === 0 ? 'text-amber-400' : 'text-emerald-600'}`} />
                      <span className={idx === 0 ? 'text-slate-200' : 'text-slate-700'}>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                to={pkg.link}
                className={`w-full py-3 px-4 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition-all uppercase tracking-wider cursor-pointer ${
                  idx === 0
                    ? 'bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 shadow-md shadow-amber-500/20'
                    : 'bg-slate-900 hover:bg-slate-800 text-white shadow-sm'
                }`}
              >
                <span>View Scope &amp; Order</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </motion.div>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Link
            to="/pricing"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-950 font-bold text-xs sm:text-sm shadow-sm transition-all hover:scale-[1.02]"
          >
            <Receipt className="w-4 h-4 text-amber-700" />
            <span>Explore Complete Pricing &amp; Retainer Packages (All 105+ Services)</span>
            <ArrowRight className="w-4 h-4 text-amber-700" />
          </Link>
        </div>
      </div>
    </section>
  );
};
