import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Sparkles,
  ArrowRight,
  Clock,
  Layers,
  Filter,
  RefreshCw,
  Globe,
  X,
  ChevronDown,
  ChevronUp,
  FileCheck,
  Receipt,
  Building2,
  Award,
  ClipboardCheck,
  AlertTriangle,
  Calculator,
  Percent,
  ShieldCheck,
  Users,
  ShoppingCart,
  CheckSquare,
  Shield,
  FileText,
  TrendingUp,
  HeartHandshake,
  Briefcase,
  Building,
  Check,
  SlidersHorizontal,
} from 'lucide-react';
import { SEO } from '../components/shared/SEO';
import { Breadcrumb } from '../components/shared/Breadcrumb';
import { ConsultationModal } from '../components/shared/ConsultationModal';
import { catalogueApi } from '../api/catalogue.api';
import { PublicServiceCategory, PublicServiceListItem } from '../types';
import { FALLBACK_105_CATEGORIES, FALLBACK_105_SERVICES } from '../data/som105CatalogueFallback';

interface RegionServicesPageProps {
  region: 'INDIA' | 'UAE';
}

const getCategoryIcon = (slug: string, className = 'w-3.5 h-3.5') => {
  switch (slug) {
    case 'gst':
      return <FileCheck className={className} />;
    case 'income-tax':
      return <Receipt className={className} />;
    case 'registration':
      return <Building2 className={className} />;
    case 'trademark':
      return <Award className={className} />;
    case 'licence':
      return <ClipboardCheck className={className} />;
    case 'notice':
      return <AlertTriangle className={className} />;
    case 'accounting':
    case 'uae-accounting':
      return <Calculator className={className} />;
    case 'tds':
      return <Percent className={className} />;
    case 'roc':
      return <ShieldCheck className={className} />;
    case 'payroll':
    case 'uae-payroll':
      return <Users className={className} />;
    case 'ecommerce':
      return <ShoppingCart className={className} />;
    case 'audit':
    case 'uae-audit':
      return <CheckSquare className={className} />;
    case 'ip':
    case 'uae-compliance':
      return <Shield className={className} />;
    case 'legal':
    case 'uae-vat':
      return <FileText className={className} />;
    case 'advisory':
      return <TrendingUp className={className} />;
    case 'ngo':
      return <HeartHandshake className={className} />;
    case 'uae-setup':
      return <Briefcase className={className} />;
    case 'uae-tax':
      return <Building className={className} />;
    default:
      return <Layers className={className} />;
  }
};

// Helper to reliably extract region ('INDIA' or 'UAE')
const getNormalizedRegion = (item: any): 'INDIA' | 'UAE' => {
  if (item.region) {
    const r = String(item.region).toUpperCase().trim();
    if (r === 'UAE') return 'UAE';
    if (r === 'INDIA') return 'INDIA';
  }
  if (item.som_number) {
    const som = Number(item.som_number);
    return som >= 87 && som <= 101 ? 'UAE' : 'INDIA';
  }
  if (item.currency && String(item.currency).toUpperCase() === 'AED') {
    return 'UAE';
  }
  return 'INDIA';
};

export const RegionServicesPage: React.FC<RegionServicesPageProps> = ({ region }) => {
  const targetReg = (region || 'INDIA').toUpperCase() as 'INDIA' | 'UAE';
  const isIndia = targetReg === 'INDIA';
  const regionName = isIndia ? 'India' : 'UAE';
  const currencySymbol = isIndia ? '₹' : 'AED';

  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'ALL';
  const initialSearch = searchParams.get('q') || '';

  // Initial regional fallback dataset (strictly isolated to targetReg)
  const initialServices = useMemo(
    () => FALLBACK_105_SERVICES.filter((s) => getNormalizedRegion(s) === targetReg),
    [targetReg]
  );
  const initialCategories = useMemo(
    () => FALLBACK_105_CATEGORIES.filter((c) => (c.region || '').toUpperCase() === targetReg),
    [targetReg]
  );

  // Master loaded data
  const [masterServices, setMasterServices] = useState<PublicServiceListItem[]>(initialServices);
  const [categories, setCategories] = useState<PublicServiceCategory[]>(initialCategories);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Synchronize state immediately whenever target region changes
  useEffect(() => {
    const regionalSvcs = FALLBACK_105_SERVICES.filter((s) => getNormalizedRegion(s) === targetReg);
    const regionalCats = FALLBACK_105_CATEGORIES.filter((c) => (c.region || '').toUpperCase() === targetReg);
    setMasterServices(regionalSvcs);
    setCategories(regionalCats);
    setSelectedCategorySlug('ALL');
  }, [targetReg]);

  // Filters state
  const [selectedCategorySlug, setSelectedCategorySlug] = useState<string>(initialCategory);
  const [searchTerm, setSearchTerm] = useState<string>(initialSearch);
  const [debouncedSearch, setDebouncedSearch] = useState<string>(initialSearch);

  // Mobile Bottom Sheet
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState<boolean>(false);

  // Modal
  const [isConsultOpen, setIsConsultOpen] = useState<boolean>(false);
  const [selectedServiceForConsult, setSelectedServiceForConsult] = useState<string>('');

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 150);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  useEffect(() => {
    const params: Record<string, string> = {};
    if (selectedCategorySlug !== 'ALL') params['category'] = selectedCategorySlug;
    if (debouncedSearch.trim()) params['q'] = debouncedSearch.trim();
    setSearchParams(params, { replace: true });
  }, [selectedCategorySlug, debouncedSearch, setSearchParams]);

  // Load region categories and all region services on mount / region change
  useEffect(() => {
    let isMounted = true;

    Promise.all([
      catalogueApi.getCategories({ activeOnly: true, region: targetReg }),
      catalogueApi.getServices({ region: targetReg, limit: 120 }),
    ])
      .then(([cats, res]) => {
        if (!isMounted) return;
        if (cats && cats.length > 0) {
          const regionalCats = cats.filter((c) => {
            const cReg = (c.region || '').toUpperCase();
            return cReg === targetReg;
          });
          if (regionalCats.length > 0) {
            setCategories(regionalCats);
          }
        }
        if (res.services && res.services.length > 0) {
          const regionalSvcs = res.services.filter((s) => getNormalizedRegion(s) === targetReg);
          if (regionalSvcs.length > 0) {
            setMasterServices(regionalSvcs);
          }
        }
        setError(null);
      })
      .catch((err) => {
        if (!isMounted) return;
        console.warn(`Failed to load ${targetReg} services from API, using fallback:`, err);
      });

    return () => {
      isMounted = false;
    };
  }, [targetReg]);

  // Compute live category counts from masterServices strictly for targetReg
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    masterServices.forEach((s) => {
      if (getNormalizedRegion(s) === targetReg) {
        const catSlug =
          s.category_slug ||
          (s as any).categorySlug ||
          categories.find((c) => c.id === s.category_id)?.slug;
        if (catSlug) {
          counts[catSlug] = (counts[catSlug] || 0) + 1;
        }
      }
    });
    return counts;
  }, [masterServices, categories, targetReg]);

  // Only show categories that belong to this region and have > 0 services
  const filteredCategories = useMemo(() => {
    return categories.filter((c) => {
      const cReg = (c.region || '').toUpperCase();
      if (cReg !== targetReg) return false;
      const count = categoryCounts[c.slug] || 0;
      return count > 0;
    });
  }, [categories, targetReg, categoryCounts]);

  // Auto-reset category if selected category is not in the filtered categories
  useEffect(() => {
    if (selectedCategorySlug !== 'ALL') {
      const exists = filteredCategories.some((c) => c.slug === selectedCategorySlug);
      if (!exists) {
        setSelectedCategorySlug('ALL');
      }
    }
  }, [filteredCategories, selectedCategorySlug]);

  // Instant reactive client-side filtering with strict region guard
  const filteredServices = useMemo(() => {
    return masterServices.filter((svc) => {
      // 0. Strict Region Guard
      if (getNormalizedRegion(svc) !== targetReg) {
        return false;
      }

      // 1. Category Filter
      if (selectedCategorySlug !== 'ALL') {
        const catSlug =
          svc.category_slug ||
          (svc as any).categorySlug ||
          categories.find((c) => c.id === svc.category_id)?.slug;
        if (catSlug !== selectedCategorySlug) {
          return false;
        }
      }

      // 2. Search Term Filter
      if (debouncedSearch.trim()) {
        const q = debouncedSearch.toLowerCase().trim();
        const inName = (svc.name || '').toLowerCase().includes(q);
        const inSlug = (svc.slug || '').toLowerCase().includes(q);
        const inDesc = (svc.short_description || svc.description || '').toLowerCase().includes(q);
        const inCat = (svc.category_name || '').toLowerCase().includes(q);
        if (!inName && !inSlug && !inDesc && !inCat) {
          return false;
        }
      }

      return true;
    });
  }, [masterServices, selectedCategorySlug, debouncedSearch, categories, targetReg]);

  const handleOpenConsult = (serviceName?: string) => {
    setSelectedServiceForConsult(serviceName || `${regionName} Practice Advisory`);
    setIsConsultOpen(true);
  };

  const handleResetFilters = () => {
    setSelectedCategorySlug('ALL');
    setSearchTerm('');
    setDebouncedSearch('');
  };

  const canonicalPath = isIndia ? '/india' : '/uae';
  const pageTitle = isIndia
    ? 'India Tax, GST, Company Registration & ROC Compliance Services | ANS Tax'
    : 'UAE Corporate Tax, VAT, Accounting & Dubai Business Setup Services | ANS Tax';
  const pageDesc = isIndia
    ? 'Explore 90 specialized Indian tax filings, GST returns, company registrations, trademark, audit, and outsourced accounting solutions.'
    : 'Comprehensive UAE tax advisory: Corporate Tax 9% registration & return, VAT 201 compliance, 0% Free Zone relief, and Dubai company setup.';

  const activeCategoryObj = categories.find((c) => c.slug === selectedCategorySlug);

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    'itemListElement': [
      {
        '@type': 'ListItem',
        'position': 1,
        'name': 'Home',
        'item': 'https://www.anstaxconsultancy.com/',
      },
      {
        '@type': 'ListItem',
        'position': 2,
        'name': isIndia ? 'India' : 'UAE',
        'item': `https://www.anstaxconsultancy.com${canonicalPath}`,
      },
    ],
  };

  return (
    <>
      <SEO
        title={pageTitle}
        description={pageDesc}
        canonicalPath={canonicalPath}
        schema={[breadcrumbSchema]}
      />

      <div className="bg-[#f8fafc] min-h-screen pb-20">
        {/* Hero Banner */}
        <section className="relative pt-8 sm:pt-14 pb-6 sm:pb-12 bg-white border-b border-slate-200/80 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.05)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            {/* Breadcrumb */}
            <Breadcrumb
              items={[{ label: isIndia ? 'India' : 'UAE' }]}
              className="mb-3"
            />

            <div className="max-w-3xl space-y-2.5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 text-amber-900 border border-amber-200 text-xs font-bold uppercase tracking-wider shadow-sm">
                <span>
                  {isIndia
                    ? '🇮🇳 Indian Regulatory Practice (90 Services)'
                    : '🇦🇪 UAE & Gulf Practice (15 Services)'}
                </span>
              </div>

              <h1 className="text-xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
                {isIndia ? (
                  <>
                    India Tax, Corporate &{' '}
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-600 to-amber-700">
                      Compliance Services
                    </span>
                  </>
                ) : (
                  <>
                    UAE Corporate Tax, VAT &{' '}
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-600 to-amber-700">
                      Business Setup
                    </span>
                  </>
                )}
              </h1>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                {isIndia
                  ? 'Complete chartered accountancy and legal compliance services covering GST, Income Tax, ROC MCA filings, Startup India, and outsourced CFO advisory.'
                  : 'Federal Tax Authority (FTA) compliant corporate tax filings, quarterly VAT returns, IFRS accounting, and Mainland/Free Zone business structuring in Dubai.'}
              </p>
            </div>
          </div>
        </section>

        {/* Sticky Filters & Search Control Center */}
        <section className="sticky top-16 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-sm py-2 sm:py-3">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-2 sm:space-y-3">
            {/* Desktop Top Row (hidden on mobile) */}
            <div className="hidden sm:flex items-center justify-between gap-2">
              {/* Region Tag */}
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200/80 text-xs font-extrabold text-slate-800 shrink-0">
                <Globe className="w-3.5 h-3.5 text-amber-600" />
                <span>{isIndia ? '🇮🇳 India Practice' : '🇦🇪 UAE Practice'}</span>
                <Link
                  to="/services"
                  className="text-[11px] font-bold text-amber-700 hover:text-amber-900 ml-1 underline underline-offset-2"
                >
                  All (105)
                </Link>
              </div>

              <div className="text-xs font-semibold text-slate-500">
                Showing <strong className="text-slate-900">{filteredServices.length}</strong> active {regionName} services
              </div>
            </div>

            {/* Search input (full width on all screens) */}
            <div className="relative w-full">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-600 pointer-events-none" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={`Search ${regionName} services (e.g. ${isIndia ? 'GST, ITR, Company Registration' : 'Corporate Tax, VAT, Business Setup'})...`}
                className="w-full pl-10 pr-10 py-2 sm:py-2.5 rounded-2xl text-xs sm:text-sm bg-slate-50/90 border border-slate-200/90 focus:bg-white focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 outline-none transition-all text-slate-900 placeholder:text-slate-400 font-medium shadow-2xs"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 rounded-full hover:bg-slate-200/60 transition-colors cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Mobile Category Trigger Bar (Visible ONLY on Mobile < sm to save screen space) */}
            <div className="flex sm:hidden items-center justify-between gap-2 pt-0.5">
              <button
                type="button"
                onClick={() => setIsMobileFilterOpen(true)}
                className={`flex-1 px-3.5 py-2 rounded-xl text-xs font-bold transition-all border flex items-center justify-between gap-2 cursor-pointer shadow-2xs ${
                  selectedCategorySlug !== 'ALL'
                    ? 'bg-slate-900 text-white border-slate-900 shadow-sm ring-1 ring-amber-400/40'
                    : 'bg-white text-slate-800 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-2 truncate">
                  <SlidersHorizontal className={`w-3.5 h-3.5 shrink-0 ${selectedCategorySlug !== 'ALL' ? 'text-amber-400' : 'text-amber-600'}`} />
                  <span className="truncate">
                    {selectedCategorySlug !== 'ALL'
                      ? activeCategoryObj?.name || 'Category'
                      : `All ${regionName} Categories`}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-black ${selectedCategorySlug !== 'ALL' ? 'bg-amber-400 text-slate-950' : 'bg-slate-100 text-slate-700'}`}>
                    {selectedCategorySlug === 'ALL'
                      ? (masterServices.length || (isIndia ? 90 : 15))
                      : (categoryCounts[selectedCategorySlug] || '')}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 opacity-60" />
                </div>
              </button>

              {selectedCategorySlug !== 'ALL' && (
                <button
                  type="button"
                  onClick={() => setSelectedCategorySlug('ALL')}
                  className="px-2.5 py-2 rounded-xl bg-slate-100 border border-slate-200 text-slate-600 hover:text-slate-900 text-xs font-bold shrink-0 cursor-pointer"
                >
                  Reset
                </button>
              )}
            </div>

            {/* Desktop / Tablet Category Wrapped Pills Bar (Visible ONLY on sm and above >= 640px) */}
            <div className="hidden sm:flex flex-wrap items-center gap-2 py-1">
              <button
                type="button"
                onClick={() => setSelectedCategorySlug('ALL')}
                className={`px-3.5 py-1.5 sm:py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all duration-200 shrink-0 cursor-pointer border flex items-center gap-2 group ${
                  selectedCategorySlug === 'ALL'
                    ? 'bg-slate-900 text-white border-slate-900 shadow-md shadow-slate-900/15 ring-2 ring-amber-400/40'
                    : 'bg-white text-slate-700 border-slate-200/90 hover:border-amber-400 hover:text-amber-900 hover:bg-amber-50/40 shadow-2xs'
                }`}
              >
                <Layers className={`w-3.5 h-3.5 transition-colors ${selectedCategorySlug === 'ALL' ? 'text-amber-400' : 'text-slate-400 group-hover:text-amber-600'}`} />
                <span>All {regionName}</span>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-black transition-colors ${
                    selectedCategorySlug === 'ALL'
                      ? 'bg-amber-400 text-slate-950 shadow-xs'
                      : 'bg-slate-100 text-slate-600 group-hover:bg-amber-100 group-hover:text-amber-900'
                  }`}
                >
                  {masterServices.length || (isIndia ? 90 : 15)}
                </span>
              </button>

              {filteredCategories.map((cat) => {
                const isActive = selectedCategorySlug === cat.slug;
                const dynamicCount = categoryCounts[cat.slug] ?? cat.serviceCount;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategorySlug(cat.slug)}
                    className={`px-3.5 py-1.5 sm:py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all duration-200 shrink-0 cursor-pointer border flex items-center gap-2 group ${
                      isActive
                        ? 'bg-slate-900 text-white border-slate-900 shadow-md shadow-slate-900/15 ring-2 ring-amber-400/40'
                        : 'bg-white text-slate-700 border-slate-200/90 hover:border-amber-400 hover:text-amber-900 hover:bg-amber-50/40 shadow-2xs'
                    }`}
                  >
                    <span className={`transition-colors ${isActive ? 'text-amber-400' : 'text-slate-400 group-hover:text-amber-600'}`}>
                      {getCategoryIcon(cat.slug, 'w-3.5 h-3.5')}
                    </span>
                    <span>{cat.name}</span>
                    {dynamicCount !== undefined && dynamicCount > 0 && (
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-black transition-colors ${
                          isActive
                            ? 'bg-amber-400 text-slate-950 shadow-xs'
                            : 'bg-slate-100 text-slate-600 group-hover:bg-amber-100 group-hover:text-amber-900'
                        }`}
                      >
                        {dynamicCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Mobile Bottom Sheet Drawer for Categories */}
        <AnimatePresence>
          {isMobileFilterOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsMobileFilterOpen(false)}
                className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 sm:hidden"
              />

              <motion.div
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 280 }}
                className="fixed bottom-0 left-0 right-0 max-h-[82vh] bg-white rounded-t-3xl p-5 z-50 flex flex-col shadow-2xl sm:hidden"
              >
                <div className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto mb-3" />
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div>
                    <h3 className="text-base font-extrabold text-slate-900">
                      {regionName} Practice Categories
                    </h3>
                    <p className="text-xs text-slate-500">
                      Select a category to filter {regionName} services
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsMobileFilterOpen(false)}
                    className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="overflow-y-auto py-3 space-y-1.5 flex-1">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategorySlug('ALL');
                      setIsMobileFilterOpen(false);
                    }}
                    className={`w-full text-left p-3 rounded-2xl text-xs font-bold flex items-center justify-between transition-colors cursor-pointer border ${
                      selectedCategorySlug === 'ALL'
                        ? 'bg-amber-50 text-amber-900 border-amber-300 shadow-sm'
                        : 'bg-white text-slate-800 border-slate-200/80 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Layers className="w-4 h-4 text-amber-600" />
                      <span>All {regionName} Categories</span>
                    </div>
                    {selectedCategorySlug === 'ALL' && (
                      <Check className="w-4 h-4 text-amber-700" />
                    )}
                  </button>

                  {filteredCategories.map((cat) => {
                    const isActive = selectedCategorySlug === cat.slug;
                    const dynamicCount = categoryCounts[cat.slug] ?? cat.serviceCount;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          setSelectedCategorySlug(cat.slug);
                          setIsMobileFilterOpen(false);
                        }}
                        className={`w-full text-left p-3 rounded-2xl text-xs font-bold flex items-center justify-between transition-colors cursor-pointer border ${
                          isActive
                            ? 'bg-[#0b1429] text-white border-[#0b1429] shadow-sm'
                            : 'bg-white text-slate-800 border-slate-200/80 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span className={isActive ? 'text-amber-400' : 'text-slate-500'}>
                            {getCategoryIcon(cat.slug, 'w-4 h-4')}
                          </span>
                          <span>{cat.name}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          {dynamicCount !== undefined && (
                            <span
                              className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                                isActive
                                  ? 'bg-amber-500 text-slate-950'
                                  : 'bg-slate-100 text-slate-600'
                              }`}
                            >
                              {dynamicCount}
                            </span>
                          )}
                          {isActive && <Check className="w-4 h-4 text-amber-400" />}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategorySlug('ALL');
                      setIsMobileFilterOpen(false);
                    }}
                    className="py-2.5 px-4 rounded-xl text-xs font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
                  >
                    Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsMobileFilterOpen(false)}
                    className="flex-1 py-2.5 px-4 rounded-xl bg-slate-900 text-white font-bold text-xs shadow cursor-pointer text-center"
                  >
                    Apply Filter ({filteredServices.length} Results)
                  </button>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Services Grid */}
        <section className="pt-4 sm:pt-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 sm:mb-6 pb-2.5 sm:pb-3 border-b border-slate-200/80">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                  <p className="text-xs text-slate-600 font-medium">
                    Showing{' '}
                    <span className="font-extrabold text-slate-900 text-xs sm:text-sm">
                      {filteredServices.length}
                    </span>{' '}
                    active {regionName} service{filteredServices.length === 1 ? '' : 's'}
                  </p>
                </div>

                {activeCategoryObj && selectedCategorySlug !== 'ALL' && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-900 text-white text-[11px] font-bold shadow-sm">
                    <span>{activeCategoryObj.name}</span>
                    <button
                      type="button"
                      onClick={() => setSelectedCategorySlug('ALL')}
                      className="hover:text-amber-400 p-0.5 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}

                {debouncedSearch && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-100 text-slate-800 border border-slate-200 text-[11px] font-bold">
                    <span>"{debouncedSearch}"</span>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchTerm('');
                        setDebouncedSearch('');
                      }}
                      className="hover:text-slate-600 p-0.5 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
              </div>

              {(selectedCategorySlug !== 'ALL' || debouncedSearch) && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="text-xs font-bold text-amber-700 hover:text-amber-900 flex items-center gap-1.5 self-start sm:self-auto px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100/80 border border-amber-200/80 transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Reset Filters</span>
                </button>
              )}
            </div>

            {loading && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                {[...Array(6)].map((_, i) => (
                  <div
                    key={i}
                    className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4 animate-pulse"
                  >
                    <div className="w-12 h-6 bg-slate-200 rounded-lg" />
                    <div className="w-3/4 h-5 bg-slate-200 rounded" />
                    <div className="w-full h-12 bg-slate-100 rounded" />
                  </div>
                ))}
              </div>
            )}

            {!loading && error && masterServices.length === 0 && (
              <div className="rounded-2xl bg-white border border-rose-200 p-8 text-center max-w-md mx-auto space-y-3">
                <p className="text-xs text-slate-600">{error}</p>
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="px-4 py-2 rounded-xl bg-slate-900 text-white font-bold text-xs"
                >
                  Retry
                </button>
              </div>
            )}

            {!loading && filteredServices.length === 0 && (
              <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center max-w-md mx-auto space-y-3">
                <h3 className="text-base font-bold text-slate-900">
                  No {regionName} services found
                </h3>
                <p className="text-xs text-slate-600">
                  Try adjusting your category filter or search query.
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs cursor-pointer"
                >
                  Clear Filters
                </button>
              </div>
            )}

            {!loading && filteredServices.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                {filteredServices.map((service, index) => {
                  const isCustomQuote =
                    service.pricing_mode === 'CUSTOM_QUOTE' ||
                    service.base_price === null ||
                    service.som_number === 105;

                  const targetUrl = `/${region.toLowerCase()}/${service.slug}`;

                  return (
                    <div
                      key={service.id || service.slug || index}
                      className="group relative flex flex-col justify-between rounded-2xl bg-white border border-slate-200/90 hover:border-amber-400 p-4 sm:p-6 transition-all duration-200 hover:-translate-y-1 shadow-sm hover:shadow-lg overflow-hidden"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2.5 flex-wrap gap-1.5">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold text-[10.5px]">
                            {getCategoryIcon(service.category_slug || '', 'w-3 h-3 text-slate-500')}
                            <span>{service.category_name || 'General'}</span>
                          </span>

                          <div className="flex items-center gap-1.5">
                            {service.som_number && (
                              <span className="text-[10px] font-extrabold text-slate-400 tracking-wider">
                                #{String(service.som_number).padStart(2, '0')}
                              </span>
                            )}
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10.5px] font-bold ${
                                isIndia
                                  ? 'bg-blue-50 text-blue-900 border border-blue-200/80'
                                  : 'bg-amber-50 text-amber-900 border border-amber-200/80'
                              }`}
                            >
                              {isIndia ? '🇮🇳 India' : '🇦🇪 UAE'}
                            </span>
                          </div>
                        </div>

                        <h3 className="text-sm sm:text-base font-bold text-slate-900 group-hover:text-amber-800 transition-colors leading-snug">
                          {service.name}
                        </h3>

                        <p className="mt-1.5 sm:mt-2 text-xs text-slate-600 leading-relaxed line-clamp-2 sm:line-clamp-3 font-normal">
                          {service.short_description ||
                            service.description ||
                            'Professional regulatory advisory and filing support.'}
                        </p>

                        {(service.turnaround || service.processing_time) && (
                          <div className="mt-2.5 sm:mt-3.5 flex items-center gap-1.5 text-[11px] text-slate-500 font-medium">
                            <Clock className="w-3.5 h-3.5 text-amber-600" />
                            <span>
                              Turnaround: {service.turnaround || service.processing_time}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="mt-4 sm:mt-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                        <div>
                          {isCustomQuote ? (
                            <div>
                              <span className="text-[10.5px] font-extrabold text-purple-700 bg-purple-50 px-2 py-0.5 rounded border border-purple-200">
                                Price on call
                              </span>
                            </div>
                          ) : (
                            <div>
                              <div className="text-xs sm:text-sm font-extrabold text-slate-900">
                                {currencySymbol}{' '}
                                {Number(
                                  service.promo_price ||
                                    service.discount_price ||
                                    service.base_price ||
                                    0
                                ).toLocaleString()}
                                <span className="text-[10px] font-normal text-slate-500 ml-1">
                                  /{service.billing_period || 'one-time'}
                                </span>
                              </div>
                              {service.promo_price &&
                                service.base_price &&
                                Number(service.promo_price) < Number(service.base_price) && (
                                  <div className="text-[10px] text-slate-400 line-through">
                                    {currencySymbol} {Number(service.base_price).toLocaleString()}
                                  </div>
                                )}
                            </div>
                          )}
                        </div>

                        <Link
                          to={targetUrl}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-900 group-hover:bg-amber-500 group-hover:text-slate-950 text-white font-bold text-xs transition-all shadow-sm shrink-0 cursor-pointer"
                        >
                          <span>View</span>
                          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Consultation Modal */}
        <ConsultationModal
          isOpen={isConsultOpen}
          onClose={() => setIsConsultOpen(false)}
          defaultService={selectedServiceForConsult}
        />
      </div>
    </>
  );
};
