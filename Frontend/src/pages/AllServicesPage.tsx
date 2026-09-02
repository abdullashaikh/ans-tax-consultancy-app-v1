import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Globe,
  Sparkles,
  ArrowRight,
  Clock,
  Layers,
  Filter,
  RefreshCw,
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
import { ConsultationModal } from '../components/shared/ConsultationModal';
import { catalogueApi } from '../api/catalogue.api';
import { PublicServiceCategory, PublicServiceListItem } from '../types';
import { FALLBACK_105_CATEGORIES, FALLBACK_105_SERVICES } from '../data/som105CatalogueFallback';
import { useRegion } from '../context/RegionContext';

// Category Icon Resolver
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

export const AllServicesPage: React.FC = () => {
  const { region: preferredRegion, selectRegion: setContextRegion } = useRegion();
  const [searchParams, setSearchParams] = useSearchParams();
  const rawRegion = (searchParams.get('region') || '').toUpperCase();
  const initialRegion = rawRegion === 'INDIA' || rawRegion === 'UAE' 
    ? rawRegion 
    : (preferredRegion === 'INDIA' || preferredRegion === 'UAE' ? preferredRegion : 'ALL');
  const initialCategory = searchParams.get('category') || 'ALL';
  const initialSearch = searchParams.get('q') || '';

  // Master loaded data (default immediately to FALLBACK_105_SERVICES to avoid 0s)
  const [masterServices, setMasterServices] = useState<PublicServiceListItem[]>(FALLBACK_105_SERVICES);
  const [categories, setCategories] = useState<PublicServiceCategory[]>(FALLBACK_105_CATEGORIES);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Active filters state
  const [selectedRegion, setSelectedRegion] = useState<string>(initialRegion);
  const [selectedCategorySlug, setSelectedCategorySlug] = useState<string>(initialCategory);
  const [searchTerm, setSearchTerm] = useState<string>(initialSearch);
  const [debouncedSearch, setDebouncedSearch] = useState<string>(initialSearch);

  // Synchronize when global region context changes and no explicit URL override
  useEffect(() => {
    const urlRegion = searchParams.get('region');
    if (!urlRegion && preferredRegion && (preferredRegion === 'INDIA' || preferredRegion === 'UAE')) {
      setSelectedRegion(preferredRegion);
    }
  }, [preferredRegion, searchParams]);

  // UI state for dropdown, mobile bottom sheet & expander
  const [isDropdownOpen, setIsDropdownOpen] = useState<boolean>(false);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState<boolean>(false);
  const [isExpandedGrid, setIsExpandedGrid] = useState<boolean>(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Consultation Modal state
  const [isConsultOpen, setIsConsultOpen] = useState<boolean>(false);
  const [selectedServiceForConsult, setSelectedServiceForConsult] = useState<string>('');

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounce search input
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 150);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  // Sync URL search params
  useEffect(() => {
    const params: Record<string, string> = {};
    if (selectedRegion !== 'ALL') params['region'] = selectedRegion.toLowerCase();
    if (selectedCategorySlug !== 'ALL') params['category'] = selectedCategorySlug;
    if (debouncedSearch.trim()) params['q'] = debouncedSearch.trim();
    setSearchParams(params, { replace: true });
  }, [selectedRegion, selectedCategorySlug, debouncedSearch, setSearchParams]);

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

  // Load Categories and all Master Services on mount
  useEffect(() => {
    let isMounted = true;

    Promise.all([
      catalogueApi.getCategories({ activeOnly: true }),
      catalogueApi.getServices({ limit: 150 }),
    ])
      .then(([cats, res]) => {
        if (!isMounted) return;
        if (cats && cats.length > 0) {
          setCategories(cats);
        }
        if (res.services && res.services.length > 0) {
          setMasterServices(res.services);
        }
        setError(null);
      })
      .catch((err) => {
        if (!isMounted) return;
        console.warn('Backend API offline, keeping authoritative 105 catalogue fallback:', err);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Compute live regional category counts from masterServices
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    const targetReg = selectedRegion.toUpperCase();

    masterServices.forEach((s) => {
      const sReg = getNormalizedRegion(s);
      if (targetReg === 'ALL' || sReg === targetReg) {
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
  }, [masterServices, selectedRegion, categories]);

  // Filter available categories: strictly show categories for selected region with > 0 active services
  const filteredCategories = useMemo(() => {
    const targetReg = selectedRegion.toUpperCase();
    return categories.filter((c) => {
      const cReg = (c.region || '').toUpperCase();
      const regionMatch = targetReg === 'ALL' || cReg === targetReg;
      if (!regionMatch) return false;
      const count = categoryCounts[c.slug] || 0;
      return count > 0;
    });
  }, [categories, selectedRegion, categoryCounts]);

  // Auto-reset category if selected category is not in the filtered categories
  useEffect(() => {
    if (selectedCategorySlug !== 'ALL') {
      const exists = filteredCategories.some((c) => c.slug === selectedCategorySlug);
      if (!exists) {
        setSelectedCategorySlug('ALL');
      }
    }
  }, [filteredCategories, selectedCategorySlug]);

  // Instant reactive client-side filtering on masterServices
  const filteredServices = useMemo(() => {
    const targetReg = selectedRegion.toUpperCase();

    return masterServices.filter((svc) => {
      // 1. Region Filter
      if (targetReg !== 'ALL') {
        const svcReg = getNormalizedRegion(svc);
        if (svcReg !== targetReg) {
          return false;
        }
      }

      // 2. Category Filter
      if (selectedCategorySlug !== 'ALL') {
        const catSlug =
          svc.category_slug ||
          (svc as any).categorySlug ||
          categories.find((c) => c.id === svc.category_id)?.slug;
        if (catSlug !== selectedCategorySlug) {
          return false;
        }
      }

      // 3. Search Term Filter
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
  }, [masterServices, selectedRegion, selectedCategorySlug, debouncedSearch, categories]);

  // Accurate Region counts
  const indiaCount = useMemo(
    () => masterServices.filter((s) => getNormalizedRegion(s) === 'INDIA').length,
    [masterServices]
  );
  const uaeCount = useMemo(
    () => masterServices.filter((s) => getNormalizedRegion(s) === 'UAE').length,
    [masterServices]
  );
  const totalCount = masterServices.length;

  const isAllSelected = selectedRegion.toUpperCase() === 'ALL';
  const isIndiaSelected = selectedRegion.toUpperCase() === 'INDIA';
  const isUaeSelected = selectedRegion.toUpperCase() === 'UAE';

  const handleOpenConsult = (serviceName?: string) => {
    setSelectedServiceForConsult(serviceName || 'General Practice Advisory');
    setIsConsultOpen(true);
  };

  const handleResetFilters = () => {
    setSelectedRegion('ALL');
    setSelectedCategorySlug('ALL');
    setSearchTerm('');
    setDebouncedSearch('');
  };

  const activeCategoryObj = categories.find((c) => c.slug === selectedCategorySlug);
  const quickCategories = useMemo(() => filteredCategories.slice(0, 6), [filteredCategories]);
  const hasMoreCategories = filteredCategories.length > 6;

  return (
    <>
      <SEO
        title="Complete Services Catalogue | ANS Tax Consultancy"
        description="Explore 105 authorized corporate, tax, GST, income tax, accounting, and legal services across India and UAE practice areas."
        canonicalPath="/services"
      />

      <div className="bg-[#f8fafc] min-h-screen pb-20">
        {/* Header Hero */}
        <section className="relative pt-8 sm:pt-14 pb-6 sm:pb-12 bg-white border-b border-slate-200/80 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.05)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-xs text-slate-500 mb-2.5 font-medium">
              <Link to="/" className="hover:text-amber-700 transition-colors">
                Home
              </Link>
              <span>/</span>
              <span className="text-amber-800 font-bold">Services Catalogue</span>
            </div>

            <div className="max-w-3xl space-y-2.5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 text-amber-900 border border-amber-200 text-xs font-bold uppercase tracking-wider shadow-sm">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                <span>105 Master Institutional Services</span>
              </div>

              <h1 className="text-xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
                Corporate, Tax & Regulatory{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-600 to-amber-700">
                  Solutions
                </span>
              </h1>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                Direct statutory compliance, business setup, and advisory solutions for companies in India and the UAE.
              </p>
            </div>
          </div>
        </section>

        {/* Compact Responsive Sticky Filter Bar */}
        <section className="sticky top-16 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-sm py-2.5 sm:py-3.5">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-2 sm:space-y-3">
            {/* 1. Practice Area Tabs (Responsive grid on mobile, inline on desktop) */}
            <div className="grid grid-cols-3 sm:inline-flex sm:items-center p-1 bg-slate-100/90 rounded-xl sm:rounded-2xl border border-slate-200/90 shadow-inner w-full sm:w-auto">
              <button
                type="button"
                onClick={() => {
                  setSelectedRegion('ALL');
                  setSelectedCategorySlug('ALL');
                }}
                className={`py-1.5 px-2 sm:px-4 rounded-lg sm:rounded-xl text-[11px] sm:text-xs font-bold transition-all text-center flex items-center justify-center gap-1 sm:gap-2 cursor-pointer ${
                  isAllSelected
                    ? 'bg-[#0b1429] text-white shadow-md shadow-slate-950/20 ring-1 ring-amber-400/40'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                }`}
              >
                <Globe className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-500 shrink-0" />
                <span className="truncate">All ({totalCount || 105})</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedRegion('INDIA');
                  setSelectedCategorySlug('ALL');
                  setContextRegion('INDIA');
                }}
                className={`py-1.5 px-2 sm:px-4 rounded-lg sm:rounded-xl text-[11px] sm:text-xs font-bold transition-all text-center flex items-center justify-center gap-1 sm:gap-2 cursor-pointer ${
                  isIndiaSelected
                    ? 'bg-[#0b1429] text-white shadow-md shadow-slate-950/20 ring-1 ring-amber-400/40'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                }`}
              >
                <span className="truncate">🇮🇳 India ({indiaCount || 90})</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedRegion('UAE');
                  setSelectedCategorySlug('ALL');
                  setContextRegion('UAE');
                }}
                className={`py-1.5 px-2 sm:px-4 rounded-lg sm:rounded-xl text-[11px] sm:text-xs font-bold transition-all text-center flex items-center justify-center gap-1 sm:gap-2 cursor-pointer ${
                  isUaeSelected
                    ? 'bg-[#0b1429] text-white shadow-md shadow-slate-950/20 ring-1 ring-amber-400/40'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                }`}
              >
                <span className="truncate">🇦🇪 UAE ({uaeCount || 15})</span>
              </button>
            </div>

            {/* 2. Search & Category Trigger Row */}
            <div className="flex items-center gap-2">
              {/* Search Box */}
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-600 pointer-events-none" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search 105 services (e.g. GST, ITR, VAT, ROC, Company Setup)..."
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

              {/* Mobile Filter Button (Visible on mobile only) */}
              <button
                type="button"
                onClick={() => setIsMobileFilterOpen(true)}
                className={`sm:hidden px-3.5 py-2 rounded-2xl text-xs font-bold transition-all border flex items-center gap-1.5 shrink-0 cursor-pointer shadow-2xs ${
                  selectedCategorySlug !== 'ALL'
                    ? 'bg-slate-900 text-white border-slate-900 shadow-sm ring-2 ring-amber-400/40'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-amber-500" />
                <span>
                  {selectedCategorySlug !== 'ALL'
                    ? activeCategoryObj?.name || 'Category'
                    : 'Category'}
                </span>
                {selectedCategorySlug !== 'ALL' && (
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                )}
              </button>
            </div>

            {/* 3. Category Horizontal Scrollbar for Mobile + Full Bar for Desktop */}
            <div className="flex items-center gap-2 overflow-x-auto py-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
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
                <span>All Categories</span>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-black transition-colors ${
                    selectedCategorySlug === 'ALL'
                      ? 'bg-amber-400 text-slate-950 shadow-xs'
                      : 'bg-slate-100 text-slate-600 group-hover:bg-amber-100 group-hover:text-amber-900'
                  }`}
                >
                  {filteredServices.length}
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
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsMobileFilterOpen(false)}
                className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 sm:hidden"
              />

              {/* Slide-up Sheet */}
              <motion.div
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 280 }}
                className="fixed bottom-0 left-0 right-0 max-h-[82vh] bg-white rounded-t-3xl p-5 z-50 flex flex-col shadow-2xl sm:hidden"
              >
                {/* Drag Handle & Header */}
                <div className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto mb-3" />
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div>
                    <h3 className="text-base font-extrabold text-slate-900">
                      {isIndiaSelected
                        ? 'India Practice Categories'
                        : isUaeSelected
                        ? 'UAE Practice Categories'
                        : 'Practice Categories'}
                    </h3>
                    <p className="text-xs text-slate-500">
                      Select a category to filter the services catalogue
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

                {/* Categories List */}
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
                      <span>All Categories</span>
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

                {/* Footer Clear / Close */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategorySlug('ALL');
                      setIsMobileFilterOpen(false);
                    }}
                    className="py-2.5 px-4 rounded-xl text-xs font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
                  >
                    Reset Category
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

        {/* Results Header & Services Grid */}
        <section className="pt-4 sm:pt-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Header info / Dynamic Count & Active Filter Tags */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 sm:mb-6 pb-2.5 sm:pb-3 border-b border-slate-200/80">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                  <p className="text-xs text-slate-600 font-medium">
                    Showing{' '}
                    <span className="font-extrabold text-slate-900 text-xs sm:text-sm">
                      {filteredServices.length}
                    </span>{' '}
                    active service{filteredServices.length === 1 ? '' : 's'}
                  </p>
                </div>

                {/* Active Filter Tags */}
                {isIndiaSelected && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-blue-50 text-blue-900 border border-blue-200 text-[11px] font-bold">
                    <span>🇮🇳 India</span>
                    <button
                      type="button"
                      onClick={() => setSelectedRegion('ALL')}
                      className="hover:text-blue-600 p-0.5 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}

                {isUaeSelected && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-50 text-amber-900 border border-amber-200 text-[11px] font-bold">
                    <span>🇦🇪 UAE</span>
                    <button
                      type="button"
                      onClick={() => setSelectedRegion('ALL')}
                      className="hover:text-amber-600 p-0.5 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}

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

              {(!isAllSelected || selectedCategorySlug !== 'ALL' || debouncedSearch) && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="text-xs font-bold text-amber-700 hover:text-amber-900 flex items-center gap-1.5 self-start sm:self-auto px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100/80 border border-amber-200/80 transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Reset All</span>
                </button>
              )}
            </div>

            {/* Loading Skeleton */}
            {loading && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {[...Array(6)].map((_, i) => (
                  <div
                    key={i}
                    className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4 animate-pulse"
                  >
                    <div className="flex justify-between items-center">
                      <div className="w-12 h-6 bg-slate-200 rounded-lg" />
                      <div className="w-16 h-5 bg-slate-200 rounded-full" />
                    </div>
                    <div className="w-3/4 h-5 bg-slate-200 rounded" />
                    <div className="w-full h-12 bg-slate-100 rounded" />
                    <div className="pt-4 border-t border-slate-100 flex justify-between items-center">
                      <div className="w-24 h-5 bg-slate-200 rounded" />
                      <div className="w-20 h-8 bg-slate-200 rounded-xl" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Error View */}
            {!loading && error && masterServices.length === 0 && (
              <div className="rounded-2xl bg-white border border-rose-200 p-8 text-center max-w-md mx-auto shadow-sm space-y-3">
                <div className="w-10 h-10 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
                  <RefreshCw className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900">Unable to load services</h3>
                <p className="text-xs text-slate-600">{error}</p>
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-colors cursor-pointer"
                >
                  Try Again
                </button>
              </div>
            )}

            {/* Empty View */}
            {!loading && filteredServices.length === 0 && (
              <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center max-w-md mx-auto shadow-sm space-y-3">
                <div className="w-10 h-10 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
                  <Search className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900">No matching services found</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  We couldn't find any services matching your criteria. Try adjusting your search
                  query or practice category.
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-colors cursor-pointer"
                >
                  Clear All Filters
                </button>
              </div>
            )}

            {/* Services Grid */}
            {!loading && filteredServices.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                {filteredServices.map((service, index) => {
                  const isCustomQuote =
                    service.pricing_mode === 'CUSTOM_QUOTE' ||
                    service.base_price === null ||
                    service.som_number === 105;

                  const regionPrefix = (getNormalizedRegion(service) || 'INDIA').toLowerCase();
                  const targetUrl = `/${regionPrefix}/${service.slug}`;

                  return (
                    <div
                      key={service.id || service.slug || index}
                      className="group relative flex flex-col justify-between rounded-2xl bg-white border border-slate-200/90 hover:border-amber-400 p-4 sm:p-6 transition-all duration-200 hover:-translate-y-1 shadow-sm hover:shadow-lg overflow-hidden"
                    >
                      {/* Ambient hover glow */}
                      <div className="absolute top-0 right-0 w-28 h-28 bg-amber-500/5 rounded-full blur-2xl group-hover:bg-amber-500/15 transition-all pointer-events-none" />

                      <div>
                        {/* Header Badges */}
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
                                getNormalizedRegion(service) === 'UAE'
                                  ? 'bg-amber-50 text-amber-900 border border-amber-200/80'
                                  : 'bg-blue-50 text-blue-900 border border-blue-200/80'
                              }`}
                            >
                              {getNormalizedRegion(service) === 'UAE' ? '🇦🇪 UAE' : '🇮🇳 India'}
                            </span>
                          </div>
                        </div>

                        {/* Title */}
                        <h3 className="text-sm sm:text-base font-bold text-slate-900 group-hover:text-amber-800 transition-colors leading-snug">
                          {service.name}
                        </h3>

                        {/* Short Description */}
                        <p className="mt-1.5 sm:mt-2 text-xs text-slate-600 leading-relaxed line-clamp-2 sm:line-clamp-3 font-normal">
                          {service.short_description ||
                            service.description ||
                            'Professional institutional tax and regulatory compliance support.'}
                        </p>

                        {/* Turnaround Badge */}
                        {(service.turnaround || service.processing_time) && (
                          <div className="mt-2.5 sm:mt-3.5 flex items-center gap-1.5 text-[11px] text-slate-500 font-medium">
                            <Clock className="w-3.5 h-3.5 text-amber-600" />
                            <span>
                              Turnaround: {service.turnaround || service.processing_time}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Footer & Action */}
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
                                {service.currency === 'AED' || getNormalizedRegion(service) === 'UAE' ? 'AED' : '₹'}{' '}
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
                                    {service.currency === 'AED' || getNormalizedRegion(service) === 'UAE'
                                      ? 'AED'
                                      : '₹'}{' '}
                                    {Number(service.base_price).toLocaleString()}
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
