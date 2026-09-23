import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  Phone,
  Mail,
  ChevronDown,
  Calendar,
  Send,
  Building2,
  Receipt,
  FileCheck2,
  Clock,
  Sparkles,
  Award,
  Users,
} from 'lucide-react';
import { SEO } from '../components/shared/SEO';
import { Breadcrumb } from '../components/shared/Breadcrumb';
import { DELHI_HUB_DATA } from '../data/delhiServicesData';
import { DUBAI_HUB_DATA } from '../data/dubaiServicesData';
import { leadsApi } from '../api/leads.api';
import { useToast } from '../context/ToastContext';
import firmData from '../data/firm.json';

interface LocationHubPageProps {
  location: 'delhi' | 'dubai';
}

export const LocationHubPage: React.FC<LocationHubPageProps> = ({ location }) => {
  const isDelhi = location === 'delhi';
  const hubData = isDelhi ? DELHI_HUB_DATA : DUBAI_HUB_DATA;
  const { showSuccess, showError } = useToast();

  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    serviceInterest: hubData.coreServices[0]?.title || 'Tax Consultation',
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.phone.trim()) {
      showError('Please provide your name and contact phone number.');
      return;
    }

    try {
      setIsSubmitting(true);
      await leadsApi.submit({
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim() || `${formData.phone.trim().replace(/[^0-9]/g, '')}@lead.anstaxconsultancy.com`,
        serviceInterest: `${hubData.city}: ${formData.serviceInterest}`,
        message: formData.message.trim(),
      });
      setIsSubmitted(true);
      showSuccess(`Thank you! Your ${hubData.city} advisory inquiry has been received. Our senior advisor will contact you promptly.`);
    } catch (err: any) {
      showError(err.response?.data?.message || 'Failed to submit consultation request. Please call or WhatsApp us directly.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Structured Data Schema
  const canonicalUrl = `https://www.anstaxconsultancy.com/${isDelhi ? 'delhi' : 'dubai'}`;

  const localBusinessSchema = isDelhi
    ? {
        '@context': 'https://schema.org',
        '@type': ['LocalBusiness', 'AccountingService', 'ProfessionalService'],
        '@id': 'https://www.anstaxconsultancy.com/delhi/#localbusiness',
        'name': 'ANS Tax Consultancy - Delhi',
        'url': canonicalUrl,
        'logo': 'https://www.anstaxconsultancy.com/logo.png',
        'image': 'https://www.anstaxconsultancy.com/logo.png',
        'description': hubData.metaDescription,
        'telephone': firmData.phone,
        'email': firmData.email,
        'priceRange': '₹₹',
        'address': {
          '@type': 'PostalAddress',
          'streetAddress': '8/131, Khichri Pur, East Delhi',
          'addressLocality': 'East Delhi',
          'addressRegion': 'Delhi',
          'postalCode': '110091',
          'addressCountry': 'IN',
        },
        'geo': {
          '@type': 'GeoCoordinates',
          'latitude': 28.6258,
          'longitude': 77.3093,
        },
        'openingHoursSpecification': [
          {
            '@type': 'OpeningHoursSpecification',
            'dayOfWeek': ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
            'opens': '09:30',
            'closes': '18:30',
          },
        ],
        'areaServed': [
          { '@type': 'City', 'name': 'Delhi' },
          { '@type': 'AdministrativeArea', 'name': 'Delhi NCR' },
          { '@type': 'Country', 'name': 'India' },
        ],
      }
    : {
        '@context': 'https://schema.org',
        '@type': ['AccountingService', 'ProfessionalService'],
        '@id': 'https://www.anstaxconsultancy.com/dubai/#accountingservice',
        'name': 'ANS Tax Consultancy - Dubai & UAE Advisory',
        'url': canonicalUrl,
        'logo': 'https://www.anstaxconsultancy.com/logo.png',
        'image': 'https://www.anstaxconsultancy.com/logo.png',
        'description': hubData.metaDescription,
        'telephone': firmData.phone,
        'email': firmData.email,
        'priceRange': 'AED',
        'areaServed': [
          { '@type': 'City', 'name': 'Dubai' },
          { '@type': 'Country', 'name': 'United Arab Emirates' },
        ],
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
            'name': 'Dubai',
            'item': canonicalUrl,
          },
        ],
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    'mainEntity': hubData.faqs.map((faq) => ({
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
        title={hubData.seoTitle}
        description={hubData.metaDescription}
        keywords={hubData.keywords}
        canonicalPath={hubData.canonicalPath}
        schema={[localBusinessSchema, breadcrumbSchema, faqSchema]}
      />

      {/* 1. Hero Header Section */}
      <section className="relative pt-10 sm:pt-14 pb-14 sm:pb-20 bg-gradient-to-b from-white via-slate-50 to-blue-50/30 border-b border-slate-200 overflow-hidden">
        <div className="absolute top-0 right-1/4 w-[450px] h-[450px] bg-amber-500/10 rounded-full blur-[140px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <Breadcrumb
            items={
              isDelhi
                ? [
                    { label: 'India', path: '/india' },
                    { label: 'Delhi' },
                  ]
                : [{ label: 'Dubai' }]
            }
            className="mb-4"
          />

          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 border border-amber-200/80 text-amber-900 text-xs font-bold uppercase tracking-wider mb-4 shadow-xs">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
              <span>{isDelhi ? '🇮🇳 Delhi NCR Practice' : '🇦🇪 UAE Corporate Practice'}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight leading-tight">
              {hubData.h1}
            </h1>

            <p className="mt-4 text-base sm:text-lg text-slate-700 font-medium leading-relaxed">
              {hubData.intro.lead}
            </p>

            <div className="mt-4 space-y-2 text-sm text-slate-600 leading-relaxed font-normal">
              {hubData.intro.description.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>

            {/* Quick Badges */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-800 shadow-xs">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>{isDelhi ? 'ICAI & GST Certified Partners' : 'FTA & Corporate Tax Advisors'}</span>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-800 shadow-xs">
                <Clock className="w-4 h-4 text-amber-600" />
                <span>100% On-Time Filing Record</span>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-800 shadow-xs">
                <MapPin className="w-4 h-4 text-blue-600" />
                <span>{isDelhi ? 'Khichri Pur, East Delhi Office' : 'Dubai & Northern Emirates Coverage'}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Core Service Offerings Grid */}
      <section className="py-14 sm:py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-700 bg-amber-50 px-3 py-1 rounded-full border border-amber-200">
              Specialized Solutions
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-3">
              Core Services in {hubData.city}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-2 font-medium">
              Click any service below to explore complete eligibility rules, document checklists, timelines, and statutory procedures.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {hubData.coreServices.map((service) => (
              <Link
                key={service.slug}
                to={`/${location}/${service.slug}`}
                className="group relative p-6 sm:p-7 rounded-3xl bg-slate-50 hover:bg-white border border-slate-200/90 hover:border-amber-400 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-800 bg-amber-100/70 px-2.5 py-0.5 rounded-full">
                      {service.badge}
                    </span>
                    <div className="w-8 h-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-400 group-hover:text-amber-600 group-hover:border-amber-300 transition-colors">
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </div>

                  <h3 className="text-lg font-bold text-slate-900 group-hover:text-amber-700 transition-colors leading-snug">
                    {service.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-slate-600 mt-2.5 leading-relaxed font-normal">
                    {service.shortDesc}
                  </p>
                </div>

                <div className="pt-5 mt-5 border-t border-slate-200/70 flex items-center justify-between text-xs font-bold text-amber-700 group-hover:text-amber-800">
                  <span>Explore Service &amp; Process</span>
                  <span>→</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Who ANS Serves & Coverage Areas */}
      <section className="py-14 sm:py-20 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            
            {/* Left: Who We Serve (7 cols) */}
            <div className="lg:col-span-7 space-y-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-amber-700 bg-amber-50 px-3 py-1 rounded-full border border-amber-200">
                  Target Clientele
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-3">
                  Who We Serve in {hubData.city}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 mt-2">
                  Tailored corporate and tax governance designed for specific enterprise formats.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {hubData.whoWeServe.map((item, idx) => (
                  <div key={idx} className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-2">
                    <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{item.title}</span>
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed font-normal">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>

              {/* Service Areas Box */}
              <div className="p-6 rounded-3xl bg-white border border-slate-200 space-y-3 shadow-xs">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-amber-600" />
                  <span>Coverage &amp; Operational Presence</span>
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {isDelhi
                    ? `From our registered corporate office at ${DELHI_HUB_DATA.officeAddress}, we provide hands-on and digital advisory across all Delhi zones:`
                    : `${DUBAI_HUB_DATA.serviceModel} We serve entities across all major jurisdictions:`}
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {hubData.serviceAreas.map((area, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 rounded-xl bg-slate-100 text-slate-800 text-[11px] font-semibold border border-slate-200/80"
                    >
                      {area}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Why Choose Us (5 cols) */}
            <div className="lg:col-span-5 space-y-4">
              <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 text-white shadow-xl border border-slate-800 space-y-6">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                    Firm Credentials
                  </span>
                  <h3 className="text-xl font-bold text-white mt-1">
                    Why Delhi &amp; Dubai Businesses Trust ANS
                  </h3>
                </div>

                <div className="space-y-4">
                  {hubData.whyChooseUs.map((point, idx) => (
                    <div key={idx} className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-lg bg-amber-400/20 text-amber-400 flex items-center justify-center shrink-0 mt-0.5 text-xs font-bold">
                        {idx + 1}
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-slate-100">{point.title}</h4>
                        <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed font-normal">
                          {point.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-300">
                  <div className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-amber-400" />
                    <span>{firmData.phone}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-amber-400" />
                    <span>{firmData.email}</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 4. Procedural Workflow (How the Process Works) */}
      <section className="py-14 sm:py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-700 bg-amber-50 px-3 py-1 rounded-full border border-amber-200">
              Clear Roadmap
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-3">
              How the Compliance Process Works
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-2 font-medium">
              Transparent 4-phase methodology from initial case analysis to statutory sign-off.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {hubData.process.map((step) => (
              <div
                key={step.step}
                className="relative p-6 rounded-3xl bg-slate-50 border border-slate-200/90 shadow-xs space-y-3"
              >
                <div className="w-10 h-10 rounded-2xl bg-amber-500 text-slate-950 font-black text-sm flex items-center justify-center shadow-sm">
                  {step.step}
                </div>
                <h3 className="text-sm font-bold text-slate-900">{step.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed font-normal">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Frequently Asked Questions */}
      <section className="py-14 sm:py-20 bg-slate-50 border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-700 bg-amber-50 px-3 py-1 rounded-full border border-amber-200">
              FAQ
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-3">
              Frequently Asked Questions: {hubData.city}
            </h2>
          </div>

          <div className="space-y-3">
            {hubData.faqs.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={idx}
                  className="rounded-2xl bg-white border border-slate-200 shadow-xs overflow-hidden transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full text-left p-5 sm:p-6 flex items-center justify-between gap-4 cursor-pointer focus:outline-none"
                    aria-expanded={isOpen}
                  >
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
                      {faq.question}
                    </h3>
                    <ChevronDown
                      className={`w-5 h-5 text-amber-600 shrink-0 transition-transform duration-200 ${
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
                        <div className="px-5 sm:px-6 pb-5 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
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
      </section>

      {/* 6. Lead Capture & Direct Consultation CTA */}
      <section id="consultation-form" className="py-14 sm:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-10 lg:p-14 border border-slate-800 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
              {/* Form Intro (5 cols) */}
              <div className="lg:col-span-5 space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/10 border border-amber-400/20 text-amber-400 text-xs font-bold">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Free Initial Case Review</span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-black text-white leading-tight">
                  Consult with Our {hubData.city} Tax Specialists
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-normal">
                  Schedule an initial confidential discussion to review your tax requirements, company incorporation structure, or notice reply.
                </p>

                <div className="pt-2 space-y-2 text-xs text-slate-400 font-medium">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Direct partner assignment within 2 business hours</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Non-disclosure protection for financial data</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Transparent itemized fee estimate with zero surprises</span>
                  </div>
                </div>
              </div>

              {/* Consultation Form (7 cols) */}
              <div className="lg:col-span-7 bg-slate-800/80 p-6 sm:p-8 rounded-2xl border border-slate-700/80 shadow-lg">
                {isSubmitted ? (
                  <div className="p-8 text-center space-y-3">
                    <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/30">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <h4 className="text-base font-bold text-white">Inquiry Received</h4>
                    <p className="text-xs text-slate-300 max-w-sm mx-auto">
                      Thank you. A senior consultant for our {hubData.city} practice has been assigned to your brief and will call you shortly.
                    </p>
                    <button
                      type="button"
                      onClick={() => setIsSubmitted(false)}
                      className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold hover:bg-amber-400 cursor-pointer mt-2"
                    >
                      Submit Another Inquiry
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="block text-xs font-bold text-slate-200">Full Name *</label>
                        <input
                          type="text"
                          required
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          placeholder="Your Name"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:border-amber-400 focus:ring-1 focus:ring-amber-400 outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-xs font-bold text-slate-200">Phone / WhatsApp *</label>
                        <input
                          type="tel"
                          required
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          placeholder="+91 / +971"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:border-amber-400 focus:ring-1 focus:ring-amber-400 outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="block text-xs font-bold text-slate-200">Email Address (Optional)</label>
                        <input
                          type="email"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          placeholder="name@company.com"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:border-amber-400 focus:ring-1 focus:ring-amber-400 outline-none"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="block text-xs font-bold text-slate-200">Service Required</label>
                        <select
                          value={formData.serviceInterest}
                          onChange={(e) => setFormData({ ...formData, serviceInterest: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:border-amber-400 focus:ring-1 focus:ring-amber-400 outline-none cursor-pointer"
                        >
                          {hubData.coreServices.map((svc) => (
                            <option key={svc.slug} value={svc.title}>
                              {svc.title}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-xs font-bold text-slate-200">Brief Case Summary</label>
                      <textarea
                        rows={2}
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        placeholder="Briefly describe your entity type, questions, or timeline..."
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:border-amber-400 focus:ring-1 focus:ring-amber-400 outline-none resize-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full py-3.5 px-6 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-all shadow-md disabled:opacity-50"
                    >
                      {isSubmitting ? (
                        <span>Processing Request...</span>
                      ) : (
                        <>
                          <Send className="w-3.5 h-3.5" />
                          <span>Request Consultation in {hubData.city}</span>
                        </>
                      )}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
