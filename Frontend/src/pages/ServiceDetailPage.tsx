import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  FileCheck2,
  HelpCircle,
  Layers,
  Phone,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  Calculator,
  FileText,
  AlertCircle,
  CheckCircle,
  ChevronDown,
  Info,
  Building2,
  MessageSquare,
  Lock,
} from 'lucide-react';
import { SEO } from '../components/shared/SEO';
import { Button } from '../components/shared/Button';
import { ConsultationModal } from '../components/shared/ConsultationModal';
import { catalogueApi } from '../api/catalogue.api';
import { analytics } from '../utils/analytics';
import { PublicServiceDetail } from '../types';

interface ServiceDetailPageProps {
  region?: 'INDIA' | 'UAE';
}

export const ServiceDetailPage: React.FC<ServiceDetailPageProps> = ({ region: propRegion }) => {
  const { slug, region: paramRegion } = useParams<{ slug: string; region?: string }>();
  const navigate = useNavigate();

  // Determine effective region
  const effectiveRegion = (propRegion || paramRegion || 'INDIA').toUpperCase() as 'INDIA' | 'UAE';
  const isIndia = effectiveRegion === 'INDIA';
  const regionName = isIndia ? 'India' : 'UAE';
  const currencySymbol = isIndia ? '₹' : 'AED';

  const [service, setService] = useState<PublicServiceDetail | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<boolean>(false);

  // FAQ open state
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  // Consultation modal
  const [isConsultOpen, setIsConsultOpen] = useState<boolean>(false);

  const rawSlug = slug || '';
  const cleanSlug = decodeURIComponent(rawSlug).replace(/^\/+|\/+$/g, '').trim();

  useEffect(() => {
    if (!cleanSlug) return;
    let isMounted = true;
    setLoading(true);
    setError(false);

    catalogueApi
      .getServiceByRegionAndSlug(effectiveRegion, cleanSlug)
      .then((data) => {
        if (!isMounted) return;
        if (data) {
          setService(data);

          // Standardized conversion event: price_view
          analytics.priceView({
            serviceId: data.id,
            serviceName: data.name,
            serviceSlug: data.slug,
            region: data.region,
            currency: data.pricing.currency,
            effectivePrice: data.pricing.effectivePrice,
          });
        } else {
          setError(true);
        }
      })
      .catch((err) => {
        if (!isMounted) return;
        console.error('Failed to load service detail:', err);
        setError(true);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [slug, effectiveRegion]);

  // Loading State
  if (loading) {
    return (
      <div className="bg-slate-50 min-h-screen pt-24 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="space-y-6 animate-pulse">
            <div className="w-48 h-4 bg-slate-200 rounded" />
            <div className="w-3/4 h-10 bg-slate-200 rounded-xl" />
            <div className="w-1/2 h-6 bg-slate-100 rounded" />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8">
              <div className="lg:col-span-8 space-y-4">
                <div className="h-64 bg-white rounded-3xl border border-slate-200" />
                <div className="h-48 bg-white rounded-3xl border border-slate-200" />
              </div>
              <div className="lg:col-span-4">
                <div className="h-96 bg-white rounded-3xl border border-slate-200" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Not Found / 404 State
  if (error || !service) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center px-4 py-20 text-center bg-slate-50">
        <SEO
          title="Service Not Found | ANS Tax Consultancy"
          description="The requested corporate or tax service could not be located on ANS Tax Consultancy."
          canonicalPath="/services"
        />
        <div className="max-w-md mx-auto space-y-6 bg-white p-8 sm:p-10 rounded-3xl border border-slate-200 shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto border border-amber-200">
            <AlertCircle className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-extrabold text-slate-900">Service Not Found</h2>
            <p className="text-xs sm:text-sm text-slate-600">
              The service &ldquo;{slug}&rdquo; is not available in our {regionName} practice or may have been updated.
            </p>
          </div>
          <div className="pt-2 flex flex-col gap-2.5">
            <Button
              variant="primary"
              href={isIndia ? '/india' : '/uae'}
              icon={<ArrowLeft className="w-4 h-4" />}
              iconPosition="left"
              className="w-full justify-center"
            >
              Back to {regionName} Services
            </Button>
            <Link
              to="/services"
              className="text-xs font-bold text-slate-600 hover:text-slate-900 py-2 transition-colors"
            >
              Browse Complete Services Catalogue →
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isCustomQuote =
    service.pricing.pricingType === 'CUSTOM_QUOTE' ||
    service.pricing.basePrice === null ||
    service.somNumber === 105;

  const canonicalUrl = `https://www.anstaxconsultancy.com/${service.region.toLowerCase()}/${service.slug}/`;

  // Schema.org Structured Data
  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    'name': service.name,
    'description': service.shortDescription || service.description,
    'provider': {
      '@type': 'AccountingService',
      'name': 'ANS Tax Consultancy',
      'url': 'https://www.anstaxconsultancy.com/'
    },
    'serviceType': service.category?.name || 'Tax Consultancy',
    'areaServed': isIndia ? 'India' : 'United Arab Emirates',
    'url': canonicalUrl,
    ...(service.pricing.effectivePrice && typeof service.pricing.effectivePrice === 'number' ? {
      'offers': {
        '@type': 'Offer',
        'price': service.pricing.effectivePrice,
        'priceCurrency': service.pricing.currency || (isIndia ? 'INR' : 'AED'),
      }
    } : {})
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    'itemListElement': [
      {
        '@type': 'ListItem',
        'position': 1,
        'name': 'Home',
        'item': 'https://www.anstaxconsultancy.com/'
      },
      {
        '@type': 'ListItem',
        'position': 2,
        'name': `${regionName} Services`,
        'item': `https://www.anstaxconsultancy.com/${service.region.toLowerCase()}/`
      },
      {
        '@type': 'ListItem',
        'position': 3,
        'name': service.name,
        'item': canonicalUrl
      }
    ]
  };

  const faqSchema = service.faqs && service.faqs.length > 0 ? {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    'mainEntity': service.faqs.map((faq) => ({
      '@type': 'Question',
      'name': faq.question,
      'acceptedAnswer': {
        '@type': 'Answer',
        'text': faq.answer,
      },
    })),
  } : null;

  const combinedSchemas = [serviceSchema, breadcrumbSchema, ...(faqSchema ? [faqSchema] : [])];

  return (
    <>
      <SEO
        title={service.seo?.title || `${service.name} | ANS Tax Consultancy`}
        description={service.seo?.metaDescription || service.shortDescription || service.description || 'Professional tax and regulatory compliance services by ANS Tax Consultancy.'}
        canonicalPath={`/${service.region.toLowerCase()}/${service.slug}`}
        schema={combinedSchemas}
      />

      <div className="bg-slate-50 min-h-screen">
        {/* 1. Hero Section */}
        <section className="relative pt-10 sm:pt-14 pb-14 sm:pb-18 bg-gradient-to-b from-white via-slate-50 to-blue-50/25 border-b border-slate-200 overflow-hidden">
          <div className="absolute top-0 right-1/4 w-[450px] h-[450px] bg-amber-500/10 rounded-full blur-[140px] pointer-events-none" />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            {/* Breadcrumb Bar */}
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-slate-500 mb-6 font-medium flex-wrap">
              <Link to="/" className="hover:text-amber-700 transition-colors">
                Home
              </Link>
              <span>/</span>
              <Link to={isIndia ? '/india' : '/uae'} className="hover:text-amber-700 transition-colors">
                {regionName} Practice
              </Link>
              <span>/</span>
              <Link to={`/services?category=${service.category?.slug}`} className="hover:text-amber-700 transition-colors">
                {service.category?.name || 'Services'}
              </Link>
              <span>/</span>
              <span className="text-amber-800 font-bold">{service.name}</span>
            </nav>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              {/* Left Column: Heading & Summary */}
              <div className="lg:col-span-8 space-y-4 sm:space-y-5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-900 border border-amber-200 text-xs font-bold uppercase tracking-wider shadow-sm">
                    <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                    <span>{service.category?.name || 'Corporate Practice'}</span>
                  </span>

                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-blue-900 border border-blue-200">
                    {isIndia ? '🇮🇳 India Practice' : '🇦🇪 UAE Practice'}
                  </span>
                </div>

                <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
                  {service.seo?.h1 || service.name}
                </h1>

                {service.shortDescription && (
                  <p className="text-base sm:text-lg text-slate-700 font-medium leading-relaxed max-w-3xl">
                    {service.shortDescription}
                  </p>
                )}

                {/* Badges / Highlights */}
                <div className="pt-2 flex flex-wrap gap-4 text-xs font-medium text-slate-600">
                  {service.content?.turnaround && (
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 shadow-sm">
                      <Clock className="w-4 h-4 text-amber-600" />
                      <span>Turnaround: <strong className="text-slate-900">{service.content.turnaround}</strong></span>
                    </div>
                  )}

                  <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 shadow-sm">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>Chartered Professional Execution</span>
                  </div>
                </div>
              </div>

              {/* Right Column: Pricing & Fast Action Card */}
              <div className="lg:col-span-4">
                <div className="rounded-3xl bg-white border border-slate-200/90 p-6 sm:p-7 shadow-xl space-y-5 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />

                  <div className="border-b border-slate-100 pb-4">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                        Professional Advisory Fee
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                        {service.pricing.billingPeriod === 'month' ? 'Monthly Retainer' : service.pricing.billingPeriod === 'year' ? 'Annual Retainer' : 'One-Time Service'}
                      </span>
                    </div>

                    {isCustomQuote ? (
                      <div className="mt-2">
                        <div className="text-xl sm:text-2xl font-extrabold text-purple-900">
                          Price on Consultation
                        </div>
                        <p className="text-xs text-slate-500 mt-1">
                          Custom quotation tailored to your corporate structure and compliance scope.
                        </p>
                      </div>
                    ) : (
                      <div className="mt-2">
                        <div className="flex items-baseline gap-2">
                          <span className="text-3xl sm:text-4xl font-black text-slate-900">
                            {currencySymbol} {Number(service.pricing.effectivePrice || service.pricing.basePrice).toLocaleString()}
                          </span>
                          <span className="text-xs text-slate-500 font-medium">
                            {service.pricing.billingPeriod ? `/${service.pricing.billingPeriod}` : ' professional fee'}
                          </span>
                        </div>

                        {service.pricing.promoPrice && service.pricing.basePrice && Number(service.pricing.promoPrice) < Number(service.pricing.basePrice) && (
                          <div className="mt-1.5 flex items-center gap-2 text-xs">
                            <span className="text-slate-400 line-through">
                              {currencySymbol} {Number(service.pricing.basePrice).toLocaleString()}
                            </span>
                            <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 font-bold border border-emerald-200 text-[11px]">
                              Special Package Active
                            </span>
                          </div>
                        )}

                        <p className="text-[11px] text-slate-500 mt-2">
                          *Govt fees, GST/VAT, DSC, and stamp duties billed separately at actuals.
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Primary CTA */}
                  <div className="space-y-2.5">
                    <Button
                      variant="primary"
                      size="lg"
                      onClick={() => setIsConsultOpen(true)}
                      icon={<Calendar className="w-4 h-4 text-slate-950" />}
                      iconPosition="left"
                      className="w-full justify-center shadow-md cursor-pointer"
                    >
                      {isCustomQuote ? 'Discuss Scope on Call' : service.cta?.text || 'Book Consultation'}
                    </Button>

                    <a
                      href={`https://wa.me/917041512939?text=${encodeURIComponent(
                        `Hello ANS Tax Consultancy, I would like to inquire about ${service.name} (${currencySymbol} ${Number(
                          service.pricing.effectivePrice || service.pricing.basePrice || 0
                        ).toLocaleString()}). Please guide me.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs shadow-sm hover:shadow transition-all"
                    >
                      <MessageSquare className="w-4 h-4 fill-current" />
                      <span>Chat on WhatsApp</span>
                    </a>

                    <div className="text-center pt-1">
                      <a
                        href="tel:+917041512939"
                        onClick={() => analytics.callClick('+917041512939', service.slug)}
                        className="inline-flex items-center gap-1.5 text-xs text-slate-600 hover:text-amber-700 font-medium transition-colors focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none rounded"
                      >
                        <Phone className="w-3.5 h-3.5 text-amber-600" />
                        <span>Instant Call: +91-7041512939</span>
                      </a>
                    </div>
                  </div>

                  {/* Quick features checklist */}
                  <div className="pt-3 border-t border-slate-100 space-y-2 text-xs text-slate-600">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>Dedicated CA/CS engagement lead</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>Digital ARN & certificate tracking</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>100% data confidentiality guarantee</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Detailed Service Overview & Scope */}
        <section className="py-12 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              {/* Main Content Body */}
              <div className="lg:col-span-8 space-y-10">
                {/* Service Overview */}
                {(service.content?.overview || service.description) && (
                  <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4">
                    <h2 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
                      <FileText className="w-5 h-5 text-amber-600" />
                      <span>Service Overview & Scope</span>
                    </h2>
                    <div className="prose prose-slate max-w-none text-xs sm:text-sm text-slate-600 leading-relaxed space-y-3 font-normal">
                      {service.content?.overview && <p>{service.content.overview}</p>}
                      {service.description && service.description !== service.content?.overview && (
                        <p>{service.description}</p>
                      )}
                    </div>
                  </div>
                )}

                {/* Eligibility */}
                {service.content?.eligibility && (
                  <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4">
                    <h2 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
                      <Building2 className="w-5 h-5 text-amber-600" />
                      <span>Eligibility</span>
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {service.content.eligibility}
                    </p>
                  </div>
                )}

                {/* Required Documents Checklist */}
                {service.content?.documents && service.content.documents.length > 0 && (
                  <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4">
                    <h2 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
                      <FileCheck2 className="w-5 h-5 text-amber-600" />
                      <span>Documents</span>
                    </h2>
                    <p className="text-xs text-slate-500">
                      Submit clear digital copies or photos through our secure client portal:
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                      {service.content.documents.map((doc: any, dIdx: number) => {
                        const docName = typeof doc === 'string' ? doc : doc.name;
                        const docDesc = typeof doc === 'string' ? null : doc.description;
                        const isReq = typeof doc === 'string' ? true : doc.isRequired !== false;

                        return (
                          <div
                            key={dIdx}
                            className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start gap-2.5"
                          >
                            <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                            <div>
                              <div className="text-xs font-bold text-slate-900">
                                {docName}
                                {isReq && <span className="text-rose-500 ml-1 text-[10px]">*</span>}
                              </div>
                              {docDesc && <p className="text-[11px] text-slate-500 mt-0.5">{docDesc}</p>}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Deliverables */}
                {service.content?.deliverables && service.content.deliverables.length > 0 && (
                  <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4">
                    <h2 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-emerald-600" />
                      <span>Official Deliverables &amp; Outcomes</span>
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {service.content.deliverables.map((item: string, idx: number) => (
                        <div
                          key={idx}
                          className="p-3.5 rounded-2xl bg-emerald-50/50 border border-emerald-200/60 flex items-start gap-2.5"
                        >
                          <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span className="text-xs font-semibold text-slate-800">{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Step-by-Step Delivery Process */}
                {service.content?.process && service.content.process.length > 0 && (
                  <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
                    <div>
                      <h2 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
                        <Clock className="w-5 h-5 text-amber-600" />
                        <span>Process</span>
                      </h2>
                      <p className="text-xs text-slate-500 mt-1">
                        Our structured multi-stage delivery model ensures 100% compliance with zero turnaround delays:
                      </p>
                    </div>

                    <div className="space-y-4">
                      {service.content.process.map((step: any, sIdx: number) => (
                        <div
                          key={sIdx}
                          className="flex items-start gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200/80"
                        >
                          <div className="w-8 h-8 rounded-xl bg-amber-500 text-slate-950 font-black text-xs flex items-center justify-center shrink-0 shadow-sm">
                            {step.step || step.stepNumber || sIdx + 1}
                          </div>
                          <div className="space-y-1">
                            <h3 className="text-xs sm:text-sm font-bold text-slate-900">{step.title}</h3>
                            <p className="text-xs text-slate-600 leading-relaxed">{step.description}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Pricing Governance & Statutory Fee Transparency */}
                <div className="rounded-3xl bg-amber-50/50 border border-amber-200/90 p-6 sm:p-8 shadow-sm space-y-4">
                  <div className="flex items-center gap-2">
                    <Info className="w-5 h-5 text-amber-700 shrink-0" />
                    <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                      Statutory Fees &amp; Pass-Through Charges
                    </h2>
                  </div>
                  <p className="text-xs sm:text-sm text-amber-900/90 leading-relaxed font-normal">
                    The quoted rate represents our firm&apos;s <strong>professional advisory, preparation, and filing fee</strong>. To maintain 100% transparent financial governance, statutory government outlays and third-party costs are billed separately at actuals:
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    <div className="p-3 rounded-2xl bg-white/80 border border-amber-200/80 text-xs space-y-1">
                      <div className="font-bold text-slate-900">🏛️ Government & Statutory Fees</div>
                      <p className="text-slate-600 text-[11px]">MCA SPICe+, GST portal, FoSCoS, and FTA EmaraTax portal challans at official rates.</p>
                    </div>
                    <div className="p-3 rounded-2xl bg-white/80 border border-amber-200/80 text-xs space-y-1">
                      <div className="font-bold text-slate-900">📑 Stamp Duty & Notarization</div>
                      <p className="text-slate-600 text-[11px]">State-specific stamp paper duty, MOA/AOA e-stamping, and notary verification fees.</p>
                    </div>
                    <div className="p-3 rounded-2xl bg-white/80 border border-amber-200/80 text-xs space-y-1">
                      <div className="font-bold text-slate-900">🔑 Class 3 DSC & Encryption</div>
                      <p className="text-slate-600 text-[11px]">Direct token costs for licensed certifying authorities (eMudhra, Capricorn, VSign).</p>
                    </div>
                    <div className="p-3 rounded-2xl bg-white/80 border border-amber-200/80 text-xs space-y-1">
                      <div className="font-bold text-slate-900">⚖️ Hearings, Audits & Penalties</div>
                      <p className="text-slate-600 text-[11px]">Statutory late filing penalties, CA audit attestations, and personal tribunal appearances.</p>
                    </div>
                  </div>

                  {service.pricing.exclusions && service.pricing.exclusions.length > 0 && (
                    <div className="pt-2">
                      <span className="text-[11px] font-bold text-amber-950 uppercase tracking-wider block mb-1">
                        Specific Scope Notes:
                      </span>
                      <ul className="list-disc list-inside text-xs text-amber-900/80 space-y-1">
                        {service.pricing.exclusions.map((ex, exIdx) => (
                          <li key={exIdx}>{ex}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Frequently Asked Questions */}
                {service.faqs && service.faqs.length > 0 && (
                  <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
                    <div>
                      <h2 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
                        <HelpCircle className="w-5 h-5 text-amber-600" />
                        <span>Frequently Asked Questions</span>
                      </h2>
                      <p className="text-xs text-slate-500 mt-1">
                        Common queries regarding {service.name} regulations and execution:
                      </p>
                    </div>

                    <div className="space-y-3">
                      {service.faqs.map((faq, fIdx) => {
                        const isOpen = openFaqIndex === fIdx;
                        const buttonId = `faq-header-${faq.id || fIdx}`;
                        const panelId = `faq-panel-${faq.id || fIdx}`;

                        return (
                          <div
                            key={faq.id || fIdx}
                            className="rounded-2xl border border-slate-200 overflow-hidden transition-colors"
                          >
                            <button
                              id={buttonId}
                              aria-expanded={isOpen}
                              aria-controls={panelId}
                              onClick={() => setOpenFaqIndex(isOpen ? null : fIdx)}
                              className="w-full p-4 text-left flex items-center justify-between gap-3 bg-slate-50/50 hover:bg-slate-50 transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none"
                            >
                              <span className="text-xs sm:text-sm font-bold text-slate-900">
                                {faq.question}
                              </span>
                              <ChevronDown
                                className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                                  isOpen ? 'rotate-180 text-amber-600' : ''
                                }`}
                              />
                            </button>
                            <AnimatePresence>
                              {isOpen && (
                                <motion.div
                                  id={panelId}
                                  role="region"
                                  aria-labelledby={buttonId}
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: 'auto', opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  transition={{ duration: 0.2 }}
                                  className="p-4 pt-2 text-xs sm:text-sm text-slate-600 leading-relaxed bg-white border-t border-slate-100"
                                >
                                  {faq.answer}
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Right Sidebar: Trust & Contact */}
              <div className="lg:col-span-4 space-y-6">
                {/* Certified Trust Card */}
                <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>ANS Assurance & Security</span>
                  </h3>
                  <div className="space-y-3 text-xs text-slate-600">
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <span><strong>10+ Years</strong> of regulatory compliance track record in India & UAE</span>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <span><strong>2,500+ Businesses</strong> successfully incorporated and managed</span>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <span>Strict non-disclosure & institutional data protection</span>
                    </div>
                  </div>
                </div>

                {/* Direct Hotline Card */}
                <div className="rounded-3xl bg-gradient-to-br from-[#0b1429] to-[#162a5c] p-6 text-white shadow-xl space-y-4">
                  <h3 className="text-sm font-bold text-amber-400">Need Immediate Assistance?</h3>
                  <p className="text-xs text-slate-300">
                    Directly contact our senior tax partners for urgent notice replies, incorporation, or filing deadlines.
                  </p>
                  <div className="space-y-2 pt-1 text-xs">
                    <a
                      href="tel:+917041512939"
                      onClick={() => analytics.callClick('+917041512939', service.slug)}
                      className="flex items-center gap-2 text-white hover:text-amber-400 font-bold transition-colors focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none rounded"
                    >
                      <Phone className="w-3.5 h-3.5 text-amber-400" />
                      <span>+91-7041512939</span>
                    </a>
                    <a
                      href="mailto:info@anstaxconsultancy.com"
                      className="flex items-center gap-2 text-slate-300 hover:text-amber-400 transition-colors focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none rounded"
                    >
                      <MessageSquare className="w-3.5 h-3.5 text-amber-400" />
                      <span>info@anstaxconsultancy.com</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Related Recommended Services */}
        {service.relatedServices && service.relatedServices.length > 0 && (
          <section className="py-12 sm:py-16 bg-white border-t border-slate-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="mb-8">
                <span className="text-[11px] font-bold text-amber-700 uppercase tracking-wider">
                  Complete Your Compliance Bundle
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                  Frequently Combined Services
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {service.relatedServices.map((rel, rIdx) => {
                  const relRegion = (rel.region || service.region).toLowerCase();
                  const relUrl = `/${relRegion}/${rel.slug}/`;

                  return (
                    <Link
                      key={rel.id || rIdx}
                      to={relUrl}
                      className="group flex flex-col justify-between p-5 rounded-3xl bg-slate-50 hover:bg-white border border-slate-200 hover:border-amber-400 transition-all duration-300 hover:-translate-y-1 shadow-sm hover:shadow-md"
                    >
                      <div className="space-y-2">
                        <div className="text-[10px] font-bold text-amber-800 px-2 py-0.5 rounded bg-amber-50 w-fit">
                          {relRegion.toUpperCase()}
                        </div>
                        <h3 className="text-sm font-bold text-slate-900 group-hover:text-amber-700 transition-colors">
                          {rel.name}
                        </h3>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-200/60 flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-900">
                          {currencySymbol} {Number(rel.promo_price || rel.discount_price || rel.base_price || 0).toLocaleString()}
                        </span>
                        <div className="w-6 h-6 rounded-lg bg-white group-hover:bg-amber-500 flex items-center justify-center text-slate-700 group-hover:text-slate-950 transition-colors">
                          <ArrowRight className="w-3.5 h-3.5" />
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* 4. Bottom CTA Consultation Trigger */}
        <section className="py-16 sm:py-20 bg-slate-900 text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              Ready to execute <span className="text-amber-400">{service.name}</span>?
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto">
              Get in touch with our chartered compliance advisors for transparent execution, fast turnaround, and zero regulatory penalties.
            </p>
            <div className="pt-2 flex justify-center">
              <Button
                variant="primary"
                size="lg"
                onClick={() => setIsConsultOpen(true)}
                icon={<Calendar className="w-4 h-4 text-slate-950" />}
                iconPosition="left"
                className="shadow-xl cursor-pointer"
              >
                {isCustomQuote ? 'Discuss on Call' : 'Start Service Now'}
              </Button>
            </div>
          </div>
        </section>

        {/* Consultation Modal */}
        <ConsultationModal
          isOpen={isConsultOpen}
          onClose={() => setIsConsultOpen(false)}
          defaultService={service.name}
          serviceId={service.id}
          serviceSlug={service.slug}
          region={service.region}
        />
      </div>
    </>
  );
};
