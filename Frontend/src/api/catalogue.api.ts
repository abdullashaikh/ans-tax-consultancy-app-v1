import { apiClient } from './client';
import fallbackServicesData from '../data/services.json';
import fallbackFirmData from '../data/firm.json';
import fallbackAboutData from '../data/about.json';

export interface DynamicCategory {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  display_order: number;
  is_active: boolean;
}

export interface DynamicService {
  id: number;
  category_id: number;
  name: string;
  slug: string;
  icon: string | null;
  short_description: string | null;
  description: string | null;
  features?: any;
  eligibility: string | null;
  documents_required_description: string | null;
  processing_time: string | null;
  base_price: string | number | null;
  discount_price: string | number | null;
  currency: string;
  is_active: boolean;
  is_featured?: boolean;
  display_order: number;
  category_name?: string;
  category_slug?: string;
}

export const catalogueApi = {
  async getCategories(): Promise<DynamicCategory[]> {
    try {
      const response = await apiClient.get('/services/categories');
      if (response.data.success && Array.isArray(response.data.data)) {
        return response.data.data;
      }
    } catch {
      // Fallback
    }
    // Static fallback categories
    return [
      { id: 1, name: 'Tax & Compliance', slug: 'tax-compliance', description: null, icon: 'Receipt', display_order: 1, is_active: true },
      { id: 2, name: 'GST & Indirect Tax', slug: 'gst-indirect-tax', description: null, icon: 'FileCheck', display_order: 2, is_active: true },
      { id: 3, name: 'Corporate & Legal', slug: 'corporate-legal', description: null, icon: 'Building2', display_order: 3, is_active: true },
      { id: 4, name: 'Accounting & Payroll', slug: 'accounting-payroll', description: null, icon: 'Calculator', display_order: 4, is_active: true },
      { id: 5, name: 'Audit & Assurance', slug: 'audit-assurance', description: null, icon: 'ShieldCheck', display_order: 5, is_active: true },
      { id: 6, name: 'Business Advisory', slug: 'business-advisory', description: null, icon: 'TrendingUp', display_order: 6, is_active: true },
    ];
  },

  async getServices(categoryId?: number): Promise<DynamicService[]> {
    try {
      const params = categoryId ? { categoryId } : {};
      const response = await apiClient.get('/services', { params });
      if (response.data.success && Array.isArray(response.data.data) && response.data.data.length > 0) {
        return response.data.data;
      }
    } catch {
      // Fallback
    }

    // Fallback mapped from local services.json
    return (fallbackServicesData as any[]).map((s, idx) => ({
      id: idx + 1,
      category_id: 1,
      name: s.title || s.name,
      slug: s.slug,
      icon: s.icon || 'Receipt',
      short_description: s.shortDescription || s.short_description,
      description: s.overview || s.description,
      features: s.packages || s.offerings,
      eligibility: s.whyItMatters || null,
      documents_required_description: null,
      processing_time: '3-7 working days',
      base_price: s.priceStarting ? s.priceStarting.replace(/[^\d]/g, '') : '999',
      discount_price: null,
      currency: 'INR',
      is_active: true,
      is_featured: idx < 6,
      display_order: idx + 1,
      category_name: 'Tax & Compliance',
      category_slug: 'tax-compliance',
    }));
  },

  async getServiceBySlug(slug: string): Promise<DynamicService | null> {
    try {
      const response = await apiClient.get(`/services/${slug}`);
      if (response.data.success && response.data.data) {
        return response.data.data;
      }
    } catch {
      // Fallback
    }

    const fallback = (fallbackServicesData as any[]).find((s) => s.slug === slug);
    if (!fallback) return null;
    return {
      id: 1,
      category_id: 1,
      name: fallback.title || fallback.name,
      slug: fallback.slug,
      icon: fallback.icon || 'Receipt',
      short_description: fallback.shortDescription,
      description: fallback.overview || fallback.description,
      features: fallback.packages || fallback.offerings,
      eligibility: fallback.whyItMatters || null,
      documents_required_description: null,
      processing_time: '3-7 working days',
      base_price: fallback.priceStarting ? fallback.priceStarting.replace(/[^\d]/g, '') : '999',
      discount_price: null,
      currency: 'INR',
      is_active: true,
      is_featured: true,
      display_order: 1,
    };
  },

  async getWebsiteContent(sectionKey?: string): Promise<Record<string, string>> {
    try {
      const params = sectionKey ? { section: sectionKey } : {};
      const response = await apiClient.get('/cms/content', { params });
      if (response.data.success && response.data.data?.grouped) {
        const grouped = response.data.data.grouped;
        if (sectionKey && grouped[sectionKey]) {
          return grouped[sectionKey];
        }
        // Flatten or return section
        return grouped[sectionKey || 'hero'] || {};
      }
    } catch {
      // Fallback
    }

    if (sectionKey === 'about') {
      return {
        headline: (fallbackAboutData as any).headline || 'A Decade of Financial Stewardship & Integrity',
        story: (fallbackAboutData as any).story || '',
        experience_years: '10+',
        clients_count: '2,500+',
      };
    }

    return {
      phone: (fallbackFirmData as any).phone || '+91-7041512939',
      email: (fallbackFirmData as any).email || 'info@anstaxconsultancy.com',
      address: (fallbackFirmData as any).address || 'East Delhi, Delhi, India',
    };
  },
};
