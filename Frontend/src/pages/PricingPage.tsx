import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Info,
  ChevronDown,
  ShieldCheck,
  Calendar,
  MessageSquare
} from 'lucide-react';
import { SEO } from '../components/shared/SEO';
import { Button } from '../components/shared/Button';
import { ConsultationModal } from '../components/shared/ConsultationModal';
import { useRegion } from '../context/RegionContext';

interface PricingPackage {
  id: string;
  name: string;
  category: string;
  region: 'INDIA' | 'UAE';
  startingPrice: string;
  billingCadence: 'one-time' | 'month' | 'year' | 'quarter';
  tagline: string;
  targetAudience: string;
  isPopular?: boolean;
  serviceSlug: string;
  included: string[];
  costsExtra: string[];
}

const PRICING_PACKAGES: PricingPackage[] = [
  // INDIA PACKAGES
  {
    id: 'in-gst-reg',
    name: 'GST Registration Package',
    category: 'GST & Indirect Tax',
    region: 'INDIA',
    startingPrice: '₹1,499',
    billingCadence: 'one-time',
    tagline: 'Turnkey GSTIN registration with jurisdictional approval',
    targetAudience: 'Startups, Traders, E-commerce sellers, and Sole Proprietors',
    serviceSlug: 'gst-registration',
    included: [
      'Complete online documentation & portal application',
      'HSN / SAC tax classification guidance',
      'Principal & additional business place verification',
      'ARN tracking until certificate issuance',
      'GST portal login credentials handover',
    ],
    costsExtra: [
      'Departmental physical verification representation (if flagged)',
      'Rent agreement stamp paper & notarization',
    ],
  },
  {
    id: 'in-gst-filing',
    name: 'Monthly GST Retainer (GSTR-1 + 3B)',
    category: 'GST & Indirect Tax',
    region: 'INDIA',
    startingPrice: '₹999',
    billingCadence: 'month',
    tagline: 'Monthly outward/inward return filing with GSTR-2B reconciliation',
    targetAudience: 'Active businesses issuing regular tax invoices',
    isPopular: true,
    serviceSlug: 'gst-return-filing',
    included: [
      'Monthly GSTR-1 sales ledger filing',
      'Monthly GSTR-3B tax computation & return filing',
      'GSTR-2B purchase input tax credit (ITC) reconciliation',
      'Cash & credit electronic ledger balancing',
      'Quarterly compliance health check',
    ],
    costsExtra: [
      'Statutory interest under Section 50 for late payments',
      'Government late filing fees for overdue periods',
    ],
  },
  {
    id: 'in-itr-salaried',
    name: 'ITR Filing – Salaried & Professionals',
    category: 'Income Tax',
    region: 'INDIA',
    startingPrice: '₹799',
    billingCadence: 'one-time',
    tagline: 'Maximized deductions under Old vs. New tax regime',
    targetAudience: 'Salaried employees with Form 16, capital gains, or freelancers',
    serviceSlug: 'itr-filing-salaried',
    included: [
      'Old vs. New regime tax comparative analysis',
      'Form 16, 26AS & Annual Information Statement (AIS) audit',
      'Capital gains & house property deduction optimization',
      'ITR-V acknowledgment & e-verification support',
      'Tax refund pre-validation check',
    ],
    costsExtra: [
      'Section 234F statutory late filing fees for expired deadlines',
      'Income Tax Notice representation under Section 143(1)',
    ],
  },
  {
    id: 'in-pvt-ltd',
    name: 'Private Limited Incorporation Bundle',
    category: 'Company Registration',
    region: 'INDIA',
    startingPrice: '₹6,999',
    billingCadence: 'one-time',
    tagline: 'Fast-track MCA SPICe+ incorporation with complete charter documents',
    targetAudience: 'High-growth startups, scale-ups, and equity-backed ventures',
    isPopular: true,
    serviceSlug: 'private-limited-company-registration',
    included: [
      'MCA RUN Name approval for 2 choices',
      'Class 3 Digital Signature Certificate (DSC) for 2 Directors',
      'DIN (Director Identification Number) allocation',
      'Customized MOA & AOA charter drafting',
      'Certificate of Incorporation (COI), PAN & TAN',
      'Zero-fee corporate bank account onboarding support',
    ],
    costsExtra: [
      'State-specific MCA stamp duty for high authorized capital (>₹15 Lakhs)',
      'INC-20A Commencement of Business CA certification',
    ],
  },
  {
    id: 'in-accounting',
    name: 'Complete Cloud Bookkeeping Retainer',
    category: 'Accounting & MIS',
    region: 'INDIA',
    startingPrice: '₹2,999',
    billingCadence: 'month',
    tagline: 'Dedicated CA-supervised cloud ledger maintenance and monthly MIS',
    targetAudience: 'SMEs, tech startups, and retail chains requiring clean books',
    serviceSlug: 'monthly-accounting-bookkeeping',
    included: [
      'Daily/weekly transaction entry on Tally / Zoho / QuickBooks',
      'Monthly Bank Reconciliation Statement (BRS)',
      'Debtor & creditor ageing analysis',
      'Monthly Profit & Loss, Balance Sheet & Cash Flow MIS',
      'Audit-ready year-end ledger finalization',
    ],
    costsExtra: [
      'Software subscription license (Zoho Books / QuickBooks fees)',
      'Statutory annual financial statement CA audit attestation',
    ],
  },
  {
    id: 'in-trademark',
    name: 'Trademark Registration & Protection',
    category: 'IP & Legal',
    region: 'INDIA',
    startingPrice: '₹1,999',
    billingCadence: 'one-time',
    tagline: 'Comprehensive 45-class TM search and Form TM-A electronic filing',
    targetAudience: 'Brand owners, D2C brands, and software businesses',
    serviceSlug: 'trademark-registration',
    included: [
      'Comprehensive similarity search across Indian IP Registry',
      'Appropriate NICE class mapping and specification drafting',
      'Form TM-A drafting and electronic filing',
      'Official application number & legal authorization to use ™ symbol',
      'Initial 12-month trademark status monitoring',
    ],
    costsExtra: [
      'Government statutory fee (₹4,500 for Startup/MSME; ₹9,000 for standard)',
      'Formal opposition response drafting or hearing appearances',
    ],
  },

  // UAE PACKAGES
  {
    id: 'uae-ct-reg',
    name: 'UAE Corporate Tax Registration',
    category: 'UAE Corporate Tax',
    region: 'UAE',
    startingPrice: 'AED 1,499',
    billingCadence: 'one-time',
    tagline: 'FTA EmaraTax Corporate Tax registration and TRN issuance',
    targetAudience: 'Mainland & Free Zone commercial license holders in Dubai/UAE',
    serviceSlug: 'corporate-tax-registration',
    included: [
      'FTA EmaraTax portal account setup and verification',
      'Commercial license and shareholder structure review',
      'Submission of Corporate Tax application to FTA',
      'Direct coordination until Corporate Tax TRN issuance',
      'Corporate Tax 9% applicability & exemption report',
    ],
    costsExtra: [
      'FTA late registration administrative penalty (AED 10,000 if past deadline)',
      'Complex group restructuring tax advisory',
    ],
  },
  {
    id: 'uae-vat-bundle',
    name: 'Quarterly UAE VAT 201 Retainer',
    category: 'UAE VAT',
    region: 'UAE',
    startingPrice: 'AED 799',
    billingCadence: 'quarter',
    tagline: 'Standard quarterly VAT 201 return preparation & input recovery',
    targetAudience: 'VAT-registered UAE entities with quarterly filing obligations',
    isPopular: true,
    serviceSlug: 'vat-return-filing',
    included: [
      'Emirates-wise output revenue segregation for Box 1',
      'Input tax eligibility audit (block non-deductible items)',
      'Reverse charge mechanism (RCM) calculations',
      'Quarterly VAT 201 computation and FTA submission',
      'FTA payment advice generation',
    ],
    costsExtra: [
      'FTA Voluntary Disclosure Form (VDF 211) corrections',
      'FTA Tax Assessment defense representation',
    ],
  },
  {
    id: 'uae-mainland-setup',
    name: 'Dubai Mainland Company Setup',
    category: 'UAE Business Setup',
    region: 'UAE',
    startingPrice: 'AED 4,999',
    billingCadence: 'one-time',
    tagline: 'Turnkey DED commercial license, MOA, and establishment card',
    targetAudience: 'Entrepreneurs establishing local trade operations across the UAE',
    isPopular: true,
    serviceSlug: 'business-setup-mainland',
    included: [
      'Initial trade name reservation & initial approval',
      'Electronic MOA (Memorandum of Association) notarization',
      'Commercial Trade License issuance from Dubai Economy (DED)',
      'Immigration Establishment Card processing',
      'Corporate bank account introduction and file preparation',
    ],
    costsExtra: [
      'Official DED government voucher & municipal market fees',
      'Investor / employee visa stamping, medical & Emirates ID costs',
      'Commercial physical office / Ejari lease charges',
    ],
  },
  {
    id: 'uae-accounting',
    name: 'UAE Cloud Accounting & Bookkeeping',
    category: 'UAE Accounting',
    region: 'UAE',
    startingPrice: 'AED 1,199',
    billingCadence: 'month',
    tagline: 'FTA-compliant monthly ledger maintenance, WPS payroll & MIS',
    targetAudience: 'UAE Free Zone and Mainland entities requiring IFRS accounts',
    serviceSlug: 'accounting-bookkeeping',
    included: [
      'Monthly bookkeeping on cloud software in AED',
      'Bank & payment gateway reconciliations',
      'WPS-compliant monthly payroll processing (SIF file)',
      'Monthly Profit & Loss, Balance Sheet & Management MIS',
      '5-Year FTA statutory digital record archive guarantee',
    ],
    costsExtra: [
      'Annual independent statutory audit certification',
      'End-of-Service Gratuity actuarial valuations',
    ],
  },
];

const PRICING_FAQS = [
  {
    q: 'Does the listed price include government statutory fees?',
    a: 'No. In strict compliance with regulatory ethics, all prices displayed represent our firm’s professional advisory and execution fees. Government portal challans (MCA SPICe+, GST, FoSCoS, FTA EmaraTax), stamp duties, and biometric fees are payable at actuals directly to the respective authorities.',
  },
  {
    q: 'How does billing work for monthly or quarterly retainers?',
    a: 'Retainers for ongoing services (like monthly GST filing, UAE VAT 201, or outsourced accounting) are billed automatically at the beginning of each billing cycle with itemized tax invoices accessible anytime in your Client Portal.',
  },
  {
    q: 'Can ANS create a custom bundled package for multiple companies?',
    a: 'Yes. For enterprises operating multiple subsidiaries, cross-border India-UAE entities, or large turnover groups, we formulate custom retainers with dedicated partner oversight. Contact our corporate advisory desk for a custom quotation.',
  },
  {
    q: 'What payment methods do you accept?',
    a: 'We accept NEFT / RTGS, IMPS, UPI, Corporate Credit Cards, and direct UAE Bank Transfers. Official tax invoices with GSTIN / TRN details are generated for every payment.',
  },
];

export const PricingPage: React.FC = () => {
  const { region, selectRegion } = useRegion();
  const currentRegion = region || 'INDIA';
  const isIndia = currentRegion === 'INDIA';

  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [isConsultOpen, setIsConsultOpen] = useState<boolean>(false);

  // Filter packages strictly by region
  const regionalPackages = PRICING_PACKAGES.filter((p) => p.region === currentRegion);
  
  // Extract unique categories
  const categories = ['ALL', ...Array.from(new Set(regionalPackages.map((p) => p.category)))];

  const filteredPackages = selectedCategory === 'ALL'
    ? regionalPackages
    : regionalPackages.filter((p) => p.category === selectedCategory);

  return (
    <div className="bg-slate-50 min-h-screen">
      <SEO
        title="Transparent Pricing & Retainer Packages | ANS Tax Consultancy"
        description="View clear starting prices, package details, what is included, and pass-through costs for India & UAE tax, corporate compliance, and accounting services."
        canonicalPath="/pricing"
      />

      {/* 1. Header Section */}
      <section className="relative pt-12 sm:pt-16 pb-12 sm:pb-16 bg-gradient-to-b from-white via-slate-50 to-amber-50/20 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200 text-xs font-bold uppercase tracking-wider shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span>100% Transparent Financial Governance</span>
          </div>

          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight max-w-4xl mx-auto">
            Clear, Predictable <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-600 to-amber-700">Professional Advisory Fees</span>
          </h1>

          <p className="text-xs sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
            No hidden clauses. We clearly distinguish our professional service charges from government statutory fees, stamp duties, and third-party expenses.
          </p>

          {/* Region Switcher Pills */}
          <div className="pt-4 flex items-center justify-center gap-2">
            <div className="p-1 bg-slate-200/80 rounded-2xl flex items-center gap-1 border border-slate-300/80 shadow-inner">
              <button
                type="button"
                onClick={() => {
                  selectRegion('INDIA');
                  setSelectedCategory('ALL');
                }}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  isIndia
                    ? 'bg-slate-900 text-white shadow-md ring-1 ring-amber-400/40'
                    : 'text-slate-700 hover:text-slate-900 hover:bg-white/60'
                }`}
              >
                🇮🇳 India Practice (INR ₹)
              </button>

              <button
                type="button"
                onClick={() => {
                  selectRegion('UAE');
                  setSelectedCategory('ALL');
                }}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  !isIndia
                    ? 'bg-slate-900 text-white shadow-md ring-1 ring-amber-400/40'
                    : 'text-slate-700 hover:text-slate-900 hover:bg-white/60'
                }`}
              >
                🇦🇪 UAE Practice (AED)
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Category Chips & Packages Grid */}
      <section className="py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Category Filter Chips */}
          <div className="flex items-center justify-center gap-2 overflow-x-auto py-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-2xl text-xs font-bold whitespace-nowrap transition-all duration-200 shrink-0 cursor-pointer border ${
                  selectedCategory === cat
                    ? 'bg-slate-900 text-white border-slate-900 shadow-md ring-2 ring-amber-400/40'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-amber-400 hover:bg-amber-50/40 shadow-2xs'
                }`}
              >
                {cat === 'ALL' ? `All ${isIndia ? 'India' : 'UAE'} Packages` : cat}
              </button>
            ))}
          </div>

          {/* Pricing Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {filteredPackages.map((pkg) => (
              <div
                key={pkg.id}
                className={`relative rounded-3xl bg-white border flex flex-col justify-between p-6 sm:p-7 transition-all duration-300 hover:shadow-xl ${
                  pkg.isPopular
                    ? 'border-amber-400 ring-2 ring-amber-400/30 shadow-md'
                    : 'border-slate-200 hover:border-amber-300 shadow-sm'
                }`}
              >
                {pkg.isPopular && (
                  <div className="absolute -top-3 right-6 px-3 py-0.5 rounded-full bg-amber-500 text-slate-950 font-black text-[10px] uppercase tracking-wider shadow-sm">
                    Most Selected
                  </div>
                )}

                <div className="space-y-5">
                  {/* Category & Title */}
                  <div>
                    <span className="text-[11px] font-bold text-amber-700 uppercase tracking-wider">
                      {pkg.category}
                    </span>
                    <h3 className="text-xl font-bold text-slate-900 mt-1 leading-snug">
                      {pkg.name}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                      {pkg.tagline}
                    </p>
                  </div>

                  {/* Price Header */}
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      Starting Professional Fee
                    </span>
                    <div className="flex items-baseline gap-1.5 mt-1">
                      <span className="text-3xl font-black text-slate-900">
                        {pkg.startingPrice}
                      </span>
                      <span className="text-xs text-slate-500 font-medium">
                        {pkg.billingCadence === 'month'
                          ? '/month'
                          : pkg.billingCadence === 'quarter'
                          ? '/quarter'
                          : pkg.billingCadence === 'year'
                          ? '/year'
                          : ' one-time'}
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-500 block mt-1">
                      Ideal for: {pkg.targetAudience}
                    </span>
                  </div>

                  {/* What's Included */}
                  <div className="space-y-2.5">
                    <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>What is Included:</span>
                    </div>
                    <ul className="space-y-1.5">
                      {pkg.included.map((inc, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs text-slate-600 leading-snug">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                          <span>{inc}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* What Costs Extra */}
                  <div className="pt-3 border-t border-slate-100 space-y-2">
                    <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <Info className="w-3.5 h-3.5 text-amber-600" />
                      <span>Pass-Through / What Costs Extra:</span>
                    </div>
                    <ul className="space-y-1">
                      {pkg.costsExtra.map((ext, e) => (
                        <li key={e} className="flex items-start gap-2 text-[11px] text-slate-500 leading-snug">
                          <span className="w-1.5 h-1.5 rounded-full bg-slate-400 mt-1.5 shrink-0" />
                          <span>{ext}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Footer Actions */}
                <div className="mt-6 pt-4 border-t border-slate-100 space-y-2">
                  <Link
                    to={`/${isIndia ? 'india' : 'uae'}/${pkg.serviceSlug}`}
                    className="inline-flex items-center justify-between w-full px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-amber-500 hover:text-slate-950 text-white font-bold text-xs transition-all shadow-sm group"
                  >
                    <span>View Service Scope & Order</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  </Link>

                  <a
                    href={`https://wa.me/917041512939?text=${encodeURIComponent(
                      `Hello ANS Tax Consultancy, I am interested in the ${pkg.name} (${pkg.startingPrice}). Please guide me.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 w-full py-2 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs border border-emerald-200 transition-colors"
                  >
                    <MessageSquare className="w-3.5 h-3.5 fill-current text-emerald-600" />
                    <span>Inquire on WhatsApp</span>
                  </a>
                </div>
              </div>
            ))}
          </div>

          {/* Full Transparency Banner */}
          <div className="rounded-3xl bg-amber-50/60 border border-amber-200/90 p-6 sm:p-8 shadow-sm">
            <div className="max-w-4xl mx-auto space-y-3">
              <h3 className="text-base sm:text-lg font-bold text-amber-950 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-amber-700" />
                <span>Statutory Pass-Through Charges Policy</span>
              </h3>
              <p className="text-xs sm:text-sm text-amber-900/90 leading-relaxed font-normal">
                ANS Tax Consultancy adheres to a transparent professional billing policy. All government portal receipts, MCA challans, stamp duty certificates, Class 3 DSC token invoices, and penalty challans are provided directly to the client at exact cost without markup.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Pricing FAQ Section */}
      <section className="py-12 sm:py-16 bg-white border-t border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-xl sm:text-3xl font-extrabold text-slate-900">
              Frequently Asked Pricing Questions
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Clear answers regarding billing frequency, statutory fees, and custom corporate packages.
            </p>
          </div>

          <div className="space-y-3">
            {PRICING_FAQS.map((faq, fIdx) => {
              const isOpen = openFaqIndex === fIdx;
              return (
                <div key={fIdx} className="rounded-2xl border border-slate-200 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : fIdx)}
                    className="w-full p-4 text-left flex items-center justify-between gap-3 bg-slate-50/60 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <span className="text-xs sm:text-sm font-bold text-slate-900">{faq.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-amber-600' : ''
                      }`}
                    />
                  </button>
                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="p-4 pt-2 text-xs sm:text-sm text-slate-600 leading-relaxed bg-white border-t border-slate-100"
                      >
                        {faq.a}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          {/* Need Custom Quote CTA */}
          <div className="text-center pt-4">
            <p className="text-xs text-slate-500 mb-3">
              Need a multi-entity or specialized enterprise retainer quote?
            </p>
            <div className="flex items-center justify-center gap-3 flex-wrap">
              <Button
                variant="primary"
                onClick={() => setIsConsultOpen(true)}
                icon={<Calendar className="w-4 h-4 text-slate-950" />}
                iconPosition="left"
              >
                Book Pricing Consultation
              </Button>
              <a
                href="https://wa.me/917041512939?text=Hello%20ANS%20Tax%20Consultancy,%20I%20would%20like%20a%20custom%20corporate%20pricing%20quote."
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs shadow-sm transition-all"
              >
                <MessageSquare className="w-4 h-4 fill-current" />
                <span>Chat on WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Consultation Modal */}
      <ConsultationModal
        isOpen={isConsultOpen}
        onClose={() => setIsConsultOpen(false)}
        defaultService="Corporate Retainer & Pricing"
      />
    </div>
  );
};
