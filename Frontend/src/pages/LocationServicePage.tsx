import React, { useState } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  ShieldCheck,
  ChevronDown,
  Building2,
  Calendar,
  Send,
  Phone,
  Mail,
  AlertTriangle,
  FileText,
  HelpCircle,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';
import { SEO } from '../components/shared/SEO';
import { Breadcrumb } from '../components/shared/Breadcrumb';
import { DELHI_SERVICES_DATA, DelhiServiceItem } from '../data/delhiServicesData';
import { DUBAI_SERVICES_DATA, DubaiServiceItem } from '../data/dubaiServicesData';
import { leadsApi } from '../api/leads.api';
import { useToast } from '../context/ToastContext';
import firmData from '../data/firm.json';

interface LocationServicePageProps {
  location: 'delhi' | 'dubai';
}

export const LocationServicePage: React.FC<LocationServicePageProps> = ({ location }) => {
  const { slug } = useParams<{ slug: string }>();
  const isDelhi = location === 'delhi';
  const { showSuccess, showError } = useToast();

  const servicesDataset = isDelhi ? DELHI_SERVICES_DATA : DUBAI_SERVICES_DATA;
  const cleanSlug = (slug || '').toLowerCase().trim();
  const service = servicesDataset[cleanSlug] as (DelhiServiceItem & DubaiServiceItem) | undefined;

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  if (!service) {
    return <Navigate to={`/${location}`} replace />;
  }

  const cityName = isDelhi ? 'Delhi' : 'Dubai';
  const hubPath = `/${location}/`;
  const canonicalUrl = `https://www.anstaxconsultancy.com/${location}/${service.slug}/`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.phone.trim()) {
      showError('Please provide your name and phone number.');
      return;
    }

    try {
      setIsSubmitting(true);
      await leadsApi.submit({
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim() || `${formData.phone.trim().replace(/[^0-9]/g, '')}@lead.anstaxconsultancy.com`,
        serviceInterest: `${cityName}: ${service.name}`,
        message: formData.message.trim(),
      });
      setIsSubmitted(true);
      showSuccess(`Thank you! Your inquiry for ${service.name} in ${cityName} has been received.`);
    } catch (err: any) {
      showError(err.response?.data?.message || 'Failed to submit request. Please contact us via Phone or WhatsApp.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Structured Data
  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    'name': service.name,
    'description': service.shortDescription,
    'provider': {
      '@type': isDelhi ? ['LocalBusiness', 'AccountingService'] : 'AccountingService',
      'name': 'ANS Tax Consultancy',
      'url': 'https://www.anstaxconsultancy.com/',
      'telephone': firmData.phone,
      'email': firmData.email,
      ...(isDelhi ? {
        'address': {
          '@type': 'PostalAddress',
          'streetAddress': '8/131, Khichri Pur, East Delhi',
          'addressLocality': 'East Delhi',
          'addressRegion': 'Delhi',
          'postalCode': '110091',
          'addressCountry': 'IN',
        }
      } : {}),
    },
    'areaServed': isDelhi ? 'Delhi, India' : 'Dubai, United Arab Emirates',
    'url': canonicalUrl,
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    'itemListElement': isDelhi
      ? [
          {
            '@type': 'ListItem',
            'position': 1,
            'name': 'Home',
            'item': 'https://www.anstaxconsultancy.com/',
          },
          {
            '@type': 'ListItem',
            'position': 2,
            'name': 'India',
            'item': 'https://www.anstaxconsultancy.com/india',
          },
          {
            '@type': 'ListItem',
            'position': 3,
            'name': 'Delhi',
            'item': 'https://www.anstaxconsultancy.com/delhi/',
          },
          {
            '@type': 'ListItem',
            'position': 4,
            'name': service.name,
            'item': canonicalUrl,
          },
        ]
      : [
          {
            '@type': 'ListItem',
            'position': 1,
            'name': 'Home',
            'item': 'https://www.anstaxconsultancy.com/',
          },
          {
            '@type': 'ListItem',
            'position': 2,
            'name': `${cityName} Services`,
            'item': `https://www.anstaxconsultancy.com/${location}/`,
          },
          {
            '@type': 'ListItem',
            'position': 3,
            'name': service.name,
            'item': canonicalUrl,
          },
        ],
  };

  const faqSchema = {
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
  };

  return (
    <div className="bg-slate-50 min-h-screen">
      <SEO
        title={service.seoTitle}
        description={service.metaDescription}
        keywords={service.keywords}
        canonicalPath={`/${location}/${service.slug}`}
        schema={[serviceSchema, breadcrumbSchema, faqSchema]}
      />

      {/* 1. Hero Header Section */}
      <section className="relative pt-10 sm:pt-14 pb-12 sm:pb-16 bg-gradient-to-b from-white via-slate-50 to-blue-50/25 border-b border-slate-200 overflow-hidden">
        <div className="absolute top-0 right-1/4 w-[450px] h-[450px] bg-amber-500/10 rounded-full blur-[140px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <Breadcrumb
            items={
              isDelhi
                ? [
                    { label: 'India', path: '/india' },
                    { label: 'Delhi', path: '/delhi' },
                    { label: service.name },
                  ]
                : [
                    { label: 'Dubai / UAE', path: '/dubai' },
                    { label: service.name },
                  ]
            }
            className="mb-4"
          />

          <div className="max-w-4xl">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold uppercase tracking-wider">
                {isDelhi ? '🇮🇳 Delhi Practice' : '🇦🇪 UAE Practice'}
              </span>
              <span className="px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold">
                {service.authority.name}
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight leading-tight">
              {service.h1}
            </h1>

            <p className="mt-4 text-base sm:text-lg text-slate-700 font-medium leading-relaxed">
              {service.shortDescription}
            </p>

            {/* Quick Metrics Bar */}
            <div className="mt-6 flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-800">
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 shadow-xs">
                <Clock className="w-4 h-4 text-amber-600" />
                <span>Timeline: {service.timeline}</span>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 shadow-xs">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>100% Statutory Compliance</span>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 shadow-xs">
                <Building2 className="w-4 h-4 text-blue-600" />
                <span>Portal: {service.authority.portal}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Body Layout (Content + Sidebar) */}
      <section className="py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            
            {/* Left Column: Comprehensive Service Content (8 cols) */}
            <div className="lg:col-span-8 space-y-12">
              
              {/* Back to Location Hub Link */}
              <div>
                <Link
                  to={hubPath}
                  className="inline-flex items-center gap-2 text-xs font-bold text-amber-700 hover:text-amber-800 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>All {cityName} Tax &amp; Accounting Services</span>
                </Link>
              </div>

              {/* 2. Overview / What is It */}
              <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-4">
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                  Overview: {service.name} in {cityName}
                </h2>
                <div className="space-y-3 text-sm text-slate-700 leading-relaxed font-normal">
                  {service.whatIsIt.map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                </div>
              </div>

              {/* 3. Who Needs It */}
              <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-5">
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                  Who Needs {service.name}?
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {service.whoNeedsIt.map((item, idx) => (
                    <div key={idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                      <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>{item.title}</span>
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed font-normal">
                        {item.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* 4. Statutory Eligibility Criteria */}
              <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-4">
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                  Eligibility Criteria &amp; Pre-requisites
                </h2>
                <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700 font-normal">
                  {service.eligibility.map((criterion, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-2 shrink-0" />
                      <span>{criterion}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* 5. Documents Required Checklist */}
              <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-6">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                    Mandatory Documents Required
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Keep digital color scans or PDFs ready to ensure seamless processing with the authorities.
                  </p>
                </div>

                <div className="space-y-5">
                  {service.documentsRequired.map((docCategory, idx) => (
                    <div key={idx} className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2">
                        <FileText className="w-4 h-4 text-amber-600" />
                        <span>{docCategory.category}</span>
                      </h3>
                      <ul className="space-y-2 text-xs text-slate-700 font-normal">
                        {docCategory.items.map((item, itemIdx) => (
                          <li key={itemIdx} className="flex items-start gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-400 mt-1.5 shrink-0" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              {/* 6. Step-by-Step Compliance Process & Timeline */}
              <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-6">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                    Step-by-Step Filing Process &amp; Timeline
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Estimated completion: <strong className="text-slate-800">{service.timeline}</strong>
                  </p>
                </div>

                <div className="space-y-4">
                  {service.process.map((step) => (
                    <div
                      key={step.step}
                      className="flex items-start gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200/80"
                    >
                      <div className="w-8 h-8 rounded-xl bg-amber-500 text-slate-950 font-black text-xs flex items-center justify-center shrink-0">
                        {step.step}
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <h3 className="text-xs sm:text-sm font-bold text-slate-900">{step.title}</h3>
                          <span className="text-[11px] font-semibold text-amber-800 bg-amber-100/70 px-2 py-0.5 rounded-md">
                            {step.duration}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed font-normal">
                          {step.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 7. Government Authority & Regulatory Framework */}
              <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-4">
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                  Applicable Government Authority &amp; Jurisdiction
                </h2>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2 text-xs">
                  <div>
                    <span className="text-slate-500 font-semibold block">Regulatory Authority:</span>
                    <span className="text-slate-900 font-bold text-sm">{service.authority.name}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 font-semibold block">Official Government Portal:</span>
                    <span className="text-amber-800 font-mono font-medium">{service.authority.portal}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 font-semibold block">Territorial Jurisdiction:</span>
                    <span className="text-slate-800 font-medium">{service.authority.jurisdiction}</span>
                  </div>
                </div>

                <div className="pt-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 mb-2">
                    Key Statutory Compliance Rules:
                  </h3>
                  <ul className="space-y-2 text-xs text-slate-600 font-normal">
                    {service.complianceRequirements.map((req, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" />
                        <span>{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* 8. Common Compliance Mistakes to Avoid */}
              <div className="bg-white p-6 sm:p-8 rounded-3xl border border-rose-200/80 shadow-xs space-y-4">
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-rose-500" />
                  <span>Common Mistakes &amp; Pitfalls to Avoid</span>
                </h2>
                <ul className="space-y-2.5 text-xs text-slate-700 font-normal">
                  {service.commonMistakes.map((mistake, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 p-3 rounded-xl bg-rose-50/50 border border-rose-100">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1.5 shrink-0" />
                      <span>{mistake}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* 9. Frequently Asked Questions */}
              <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-6">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                    Frequently Asked Questions
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Clear, verified answers regarding {service.name} in {cityName}.
                  </p>
                </div>

                <div className="space-y-3">
                  {service.faqs.map((faq, idx) => {
                    const isOpen = openFaqIndex === idx;
                    return (
                      <div
                        key={idx}
                        className="rounded-2xl bg-slate-50 border border-slate-200/80 overflow-hidden"
                      >
                        <button
                          type="button"
                          onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                          className="w-full text-left p-4 sm:p-5 flex items-center justify-between gap-4 cursor-pointer focus:outline-none"
                          aria-expanded={isOpen}
                        >
                          <h3 className="text-xs sm:text-sm font-bold text-slate-900 leading-snug">
                            {faq.question}
                          </h3>
                          <ChevronDown
                            className={`w-4 h-4 text-amber-600 shrink-0 transition-transform duration-200 ${
                              isOpen ? 'rotate-180' : ''
                            }`}
                          />
                        </button>

                        <AnimatePresence>
                          {isOpen && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.2 }}
                            >
                              <div className="px-4 sm:px-5 pb-4 text-xs text-slate-600 leading-relaxed border-t border-slate-200/60 pt-2.5">
                                {faq.answer}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 10. Related Services Cross-Linking */}
              {service.relatedSlugs && service.relatedSlugs.length > 0 && (
                <div className="p-6 sm:p-8 rounded-3xl bg-slate-100 border border-slate-200/90 space-y-4">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900">
                    Related {cityName} Services
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {service.relatedSlugs.map((relSlug) => {
                      const relService = servicesDataset[relSlug];
                      if (!relService) return null;
                      return (
                        <Link
                          key={relSlug}
                          to={`/${location}/${relSlug}/`}
                          className="p-3.5 rounded-xl bg-white border border-slate-200 hover:border-amber-400 hover:shadow-sm transition-all group flex items-center justify-between"
                        >
                          <span className="text-xs font-bold text-slate-800 group-hover:text-amber-700 transition-colors">
                            {relService.name} in {cityName}
                          </span>
                          <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-amber-600 group-hover:translate-x-0.5 transition-transform" />
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}

            </div>

            {/* Right Column: Sticky Consultation Lead Form (4 cols) */}
            <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
              <div className="bg-slate-900 text-white p-6 sm:p-7 rounded-3xl border border-slate-800 shadow-xl space-y-5">
                <div className="space-y-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                    Direct Inquiry
                  </span>
                  <h3 className="text-lg font-bold text-white">
                    Request Consultation
                  </h3>
                  <p className="text-xs text-slate-400">
                    Consult our {cityName} chartered tax desk regarding <strong className="text-slate-200">{service.name}</strong>.
                  </p>
                </div>

                {isSubmitted ? (
                  <div className="p-6 rounded-2xl bg-emerald-950/80 border border-emerald-500/40 text-center space-y-2">
                    <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                    <h4 className="text-sm font-bold text-white">Request Received</h4>
                    <p className="text-xs text-emerald-200">
                      Our senior consultant will contact you shortly to review your case.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-3.5">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-300 mb-1">Full Name *</label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Your Name"
                        className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:border-amber-400 focus:ring-1 focus:ring-amber-400 outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-300 mb-1">Phone / WhatsApp *</label>
                      <input
                        type="tel"
                        required
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="+91 / +971"
                        className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:border-amber-400 focus:ring-1 focus:ring-amber-400 outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-300 mb-1">Email Address (Optional)</label>
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="you@company.com"
                        className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:border-amber-400 focus:ring-1 focus:ring-amber-400 outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-300 mb-1">Case Notes / Questions</label>
                      <textarea
                        rows={2}
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        placeholder="Brief requirements or deadline..."
                        className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:border-amber-400 focus:ring-1 focus:ring-amber-400 outline-none resize-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer transition-all shadow-md disabled:opacity-50"
                    >
                      {isSubmitting ? (
                        <span>Submitting...</span>
                      ) : (
                        <>
                          <Send className="w-3.5 h-3.5" />
                          <span>Get Free Case Review</span>
                        </>
                      )}
                    </button>
                  </form>
                )}

                {/* Direct Hotline */}
                <div className="pt-3 border-t border-slate-800 text-xs text-slate-400 space-y-2">
                  <div className="flex items-center justify-between">
                    <span>Direct WhatsApp:</span>
                    <a
                      href="https://wa.me/917041512939"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-emerald-400 font-bold hover:underline"
                    >
                      +91-7041512939
                    </a>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Phone Line:</span>
                    <a href={`tel:${firmData.phone}`} className="text-amber-400 font-bold hover:underline">
                      {firmData.phone}
                    </a>
                  </div>
                </div>
              </div>

              {/* Office Presence Card */}
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-2 text-xs">
                <span className="font-bold text-slate-900 block flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-amber-600" />
                  <span>{isDelhi ? 'Delhi Registered Office' : 'Dubai Practice Desk'}</span>
                </span>
                <p className="text-slate-600 leading-relaxed">
                  {isDelhi
                    ? firmData.address
                    : 'Dedicated UAE Corporate Tax & VAT Advisory Desk serving Mainland and Free Zone companies across Dubai and the UAE.'}
                </p>
              </div>
            </div>

          </div>
        </div>
      </section>
    </div>
  );
};
