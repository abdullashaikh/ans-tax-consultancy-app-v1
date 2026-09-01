import { apiClient } from './client';
import {
  PublicServiceCategory,
  PublicServiceDetail,
  PublicServiceListItem,
} from '../types';
import {
  FALLBACK_105_SERVICES,
  FALLBACK_105_CATEGORIES,
} from '../data/som105CatalogueFallback';
import fallbackFirmData from '../data/firm.json';
import fallbackAboutData from '../data/about.json';

export interface ServiceQueryParams {
  categoryId?: number;
  categorySlug?: string;
  region?: string;
  search?: string;
  featured?: boolean;
  page?: number;
  limit?: number;
  all?: boolean;
}

export const catalogueApi = {
  /**
   * Fetch active categories (optionally filtered by region)
   */
  async getCategories(params?: { activeOnly?: boolean; region?: string }): Promise<PublicServiceCategory[]> {
    try {
      const response = await apiClient.get('/services/categories', {
        params: {
          activeOnly: params?.activeOnly !== false,
          region: params?.region,
        },
      });

      if (response.data?.success && Array.isArray(response.data.data) && response.data.data.length > 0) {
        return response.data.data.map((c: any) => ({
          id: c.id,
          name: c.name,
          slug: c.slug,
          region: c.region,
          description: c.description,
          icon: c.icon,
          displayOrder: c.display_order,
          serviceCount: Number(c.service_count || 0),
        }));
      }
    } catch (err) {
      console.warn('Failed to load categories from API, using authoritative fallback', err);
    }

    // Authoritative 105 SOM categories fallback
    if (params?.region) {
      const reg = params.region.toUpperCase();
      return FALLBACK_105_CATEGORIES.filter((c) => !c.region || c.region === reg || c.region === 'GLOBAL');
    }
    return FALLBACK_105_CATEGORIES;
  },

  /**
   * Fetch services list with search, category, region filters
   */
  async getServices(params?: ServiceQueryParams): Promise<{ services: PublicServiceListItem[]; total: number }> {
    try {
      const response = await apiClient.get('/services', { params });
      if (response.data?.success && Array.isArray(response.data.data) && response.data.data.length > 0) {
        return {
          services: response.data.data,
          total: response.data.meta?.total || response.data.data.length,
        };
      }
    } catch (err) {
      console.warn('Failed to load services from API, using authoritative fallback', err);
    }

    // Authoritative 105 SOM Services Fallback with full filtering
    let list: PublicServiceListItem[] = [...FALLBACK_105_SERVICES];

    // Apply Region filter
    if (params?.region && params.region.toUpperCase() !== 'ALL') {
      const reg = params.region.toUpperCase();
      list = list.filter((s) => s.region === reg);
    }

    // Apply Category filter
    if (params?.categorySlug && params.categorySlug !== 'ALL') {
      list = list.filter((s) => s.category_slug === params.categorySlug);
    }

    // Apply Search filter
    if (params?.search && params.search.trim()) {
      const q = params.search.toLowerCase().trim();
      list = list.filter(
        (s) =>
          (s.name || '').toLowerCase().includes(q) ||
          (s.slug || '').toLowerCase().includes(q) ||
          (s.short_description || '').toLowerCase().includes(q) ||
          (s.category_name || '').toLowerCase().includes(q)
      );
    }

    return { services: list, total: list.length };
  },

  /**
   * Fetch complete Section 14 service detail by region and slug
   */
  async getServiceByRegionAndSlug(region: string, slug: string): Promise<PublicServiceDetail | null> {
    const cleanSlug = decodeURIComponent(slug || '').replace(/^\/+|\/+$/g, '').trim().toLowerCase();
    const normalizedReg = (region || 'INDIA').toUpperCase();
    const normalizedRegion = normalizedReg.toLowerCase();

    try {
      const response = await apiClient.get(`/services/${normalizedRegion}/${cleanSlug}`);

      if (response.data?.success && response.data.data) {
        return response.data.data as PublicServiceDetail;
      }
    } catch (err: any) {
      console.warn(`API lookup for /services/${normalizedRegion}/${cleanSlug} failed, using authoritative 105 dataset:`, err);
    }

    // Fallback Section 14 item lookup from 105 catalogue
    let match = FALLBACK_105_SERVICES.find(
      (s) => (s.region || '').toUpperCase() === normalizedReg && (s.slug || '').toLowerCase() === cleanSlug
    );

    // If not matched strictly by region, try finding by slug alone
    if (!match) {
      match = FALLBACK_105_SERVICES.find(
        (s) => (s.slug || '').toLowerCase() === cleanSlug
      );
    }

    if (!match) return null;

    const isCustomQuote =
      match.pricing_mode === 'CUSTOM_QUOTE' ||
      match.base_price === null ||
      match.som_number === 105;

    const detail: PublicServiceDetail = {
      id: match.id,
      somNumber: match.som_number,
      name: match.name,
      slug: match.slug,
      region: match.region,
      category: {
        id: match.category_id || 1,
        name: match.category_name || 'General',
        slug: match.category_slug || 'general',
      },
      shortDescription: match.short_description || null,
      description: match.description || null,
      featured: Boolean(match.is_featured),
      pricing: {
        basePrice: match.base_price,
        promoPrice: match.promo_price,
        effectivePrice: isCustomQuote
          ? 'Price to be discussed on call'
          : match.promo_price || match.base_price || 0,
        currency: match.currency,
        billingPeriod: match.billing_period || 'one-time',
        pricingType: isCustomQuote ? 'CUSTOM_QUOTE' : (match.pricing_mode || 'FIXED'),
        notes: match.pricing_notes,
      },
      content: {
        overview: match.description || match.short_description || null,
        eligibility: 'All compliant business entities and individuals.',
        turnaround: match.turnaround || '3-7 working days',
        deliverables: ['Statutory Certificate / Filing Acknowledgment', 'Compliance Verification Report'],
        process: [
          { step: 1, title: 'Document Collection', description: 'Submit required KYC and regulatory papers' },
          { step: 2, title: 'Verification & Preparation', description: 'Chartered accountant inspection & application filing' },
          { step: 3, title: 'Certificate Delivery', description: 'Final approval from statutory authority' },
        ],
        documents: [
          { name: 'PAN / Passport / Trade License' },
          { name: 'Address Proof / Office Utility Bill' },
        ],
      },
      faqs: [
        { question: 'What is the processing time?', answer: match.turnaround || '3-7 working days' },
      ],
      relatedServices: FALLBACK_105_SERVICES.filter(
        (s) => s.region === match.region && s.id !== match.id && s.category_slug === match.category_slug
      )
        .slice(0, 3)
        .map((s) => ({
          id: s.id,
          name: s.name,
          slug: s.slug,
          region: s.region,
          short_description: s.short_description || undefined,
          base_price: s.base_price,
          promo_price: s.promo_price,
          currency: s.currency,
        })),
      seo: {
        title: `${match.name} | ANS Tax Consultancy`,
        metaDescription: match.short_description || match.name,
        h1: match.name,
      },
      cta: {
        text: 'Book Consultation',
        link: '#consult',
        type: 'CONSULTATION',
      },
    };

    return detail;
  },

  /**
   * Legacy lookup fallback by slug alone
   */
  async getServiceBySlug(slug: string): Promise<PublicServiceListItem | null> {
    try {
      const response = await apiClient.get(`/services/${slug}`);
      if (response.data?.success && response.data.data) {
        return response.data.data;
      }
    } catch (err) {
      console.warn(`Failed to fetch service for slug: ${slug}`, err);
    }
    const clean = slug.toLowerCase();
    return FALLBACK_105_SERVICES.find((s) => s.slug.toLowerCase() === clean) || null;
  },

  /**
   * Search services
   */
  async searchServices(query: string, region?: string): Promise<PublicServiceListItem[]> {
    const res = await this.getServices({ search: query.trim(), region, limit: 50 });
    return res.services;
  },

  /**
   * Fetch CMS website content
   */
  async getWebsiteContent(sectionKey?: string): Promise<Record<string, string>> {
    try {
      const params = sectionKey ? { section: sectionKey } : {};
      const response = await apiClient.get('/cms/content', { params });
      if (response.data?.success && response.data.data?.grouped) {
        const grouped = response.data.data.grouped;
        if (sectionKey && grouped[sectionKey]) {
          return grouped[sectionKey];
        }
        return grouped[sectionKey || 'hero'] || {};
      }
    } catch {
      // Fallback
    }

    return {};
  },
};
