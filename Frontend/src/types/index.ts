export interface FirmInfo {
  name: string;
  shortName: string;
  tagline: string;
  subTagline: string;
  founded: number;
  phone: string;
  email: string;
  address: string;
  workingHours: string;
  social: {
    linkedin: string;
    twitter: string;
    facebook: string;
    instagram: string;
  };
  certifications: string[];
}

export interface ServiceOffering {
  title: string;
  description: string;
  icon?: string;
}

export interface ServiceFaq {
  question: string;
  answer: string;
}

export interface ServicePackage {
  name: string;
  price: string;
  features: string[];
}

// ==========================================
// DYNAMIC 105 SOM SERVICE TYPES (PHASE 3)
// ==========================================

export interface PublicServiceCategory {
  id: number;
  name: string;
  slug: string;
  region?: 'INDIA' | 'UAE' | 'GLOBAL';
  description?: string | null;
  icon?: string | null;
  displayOrder?: number;
  serviceCount?: number;
}

export interface PublicServicePricing {
  basePrice: number | string | null;
  promoPrice?: number | string | null;
  effectivePrice: number | string;
  currency: string;
  billingPeriod: string;
  pricingType: 'FIXED' | 'STARTING_FROM' | 'CUSTOM_QUOTE' | string;
  notes?: string | null;
  exclusions?: string[];
}

export interface PublicServiceDocument {
  id?: number;
  name: string;
  description?: string | null;
  isRequired?: boolean;
  displayOrder?: number;
}

export interface PublicServiceProcessStep {
  id?: number;
  step?: number;
  stepNumber?: number;
  title: string;
  description: string;
}

export interface PublicServiceFaq {
  id?: number;
  question: string;
  answer: string;
  displayOrder?: number;
}

export interface PublicRelatedService {
  id: number;
  name: string;
  slug: string;
  region: 'INDIA' | 'UAE';
  short_description?: string;
  base_price?: number | string | null;
  discount_price?: number | string | null;
  promo_price?: number | string | null;
  currency?: string;
}

export interface PublicServiceCTA {
  text: string;
  link: string;
  type: string;
}

export interface PublicServiceSEO {
  title: string | null;
  metaDescription: string | null;
  h1: string | null;
}

export interface PublicServiceContent {
  overview: string | null;
  eligibility: string | null;
  documents: PublicServiceDocument[] | string[];
  deliverables: string[];
  process: PublicServiceProcessStep[];
  turnaround: string | null;
}

export interface PublicServiceDetail {
  id: number;
  somNumber?: number | null;
  name: string;
  slug: string;
  region: 'INDIA' | 'UAE';
  category: {
    id: number;
    name: string;
    slug: string;
  };
  shortDescription: string | null;
  description: string | null;
  featured: boolean;
  pricing: PublicServicePricing;
  content: PublicServiceContent;
  seo: PublicServiceSEO;
  faqs: PublicServiceFaq[];
  relatedServices: PublicRelatedService[];
  cta: PublicServiceCTA;
}

export interface PublicServiceListItem {
  id: number;
  som_number?: number | null;
  category_id: number;
  category_name?: string;
  category_slug?: string;
  name: string;
  slug: string;
  region: 'INDIA' | 'UAE';
  icon?: string | null;
  short_description?: string | null;
  description?: string | null;
  turnaround?: string | null;
  processing_time?: string | null;
  base_price: number | string | null;
  discount_price?: number | string | null;
  promo_price?: number | string | null;
  currency: string;
  billing_period?: string;
  pricing_mode?: string;
  pricing_notes?: string | null;
  is_active: boolean;
  is_featured?: boolean;
  display_order: number;
  created_at?: string;
}

export interface MasterServiceItem {
  id: number;
  slug: string;
  country: 'india' | 'uae';
  category: string;
  seoUrl: string;
  title: string;
  seoTitle: string;
  metaDescription: string;
  h1: string;
  openingAnswer: string;
  eligibility: string[];
  documentsRequired: string[];
  deliverables: string[];
  process: string[];
  turnaround: string;
  fixedPrice: string;
  discountPrice: string;
  priceUnit?: string;
  isCustomPrice?: boolean;
  tagline: string;
  overview: string;
  faqs: ServiceFaq[];
  relatedSlugs: string[];
  isTop12?: boolean;
}

export interface ServiceItem {
  slug: string;
  title: string;
  shortDescription: string;
  icon: string;
  tagline: string;
  overview: string;
  whyItMatters: string;
  priceStarting?: string;
  packages?: ServicePackage[];
  offerings: ServiceOffering[];
  requiredDocuments?: string[];
  deliverables: string[];
  faqs: ServiceFaq[];
  country?: 'india' | 'uae';
  category?: string;
  seoUrl?: string;
}

export interface StatItem {
  id: string;
  label: string;
  value: number;
  suffix: string;
  description: string;
}

export interface TestimonialItem {
  id: number;
  name: string;
  role: string;
  company: string;
  avatar: string;
  quote: string;
  serviceUsed: string;
  rating: number;
}

export interface ProcessItem {
  step: string;
  title: string;
  subtitle: string;
  description: string;
  icon: string;
}

export interface LeadershipMember {
  name: string;
  role: string;
  qualifications: string;
  experience: string;
  bio: string;
  image?: string;
}

export interface CoreValue {
  title: string;
  description: string;
  icon: string;
}

export interface AboutData {
  hero: {
    title: string;
    subtitle: string;
  };
  story: {
    heading: string;
    paragraphs: string[];
  };
  mission: {
    title: string;
    description: string;
  };
  vision: {
    title: string;
    description: string;
  };
  values: CoreValue[];
  leadership: LeadershipMember[];
}

// ==========================================
// CLIENT PORTAL & API TYPES
// ==========================================

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

export interface ClientUser {
  id: string | number;
  publicId: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  roles: string[];
  permissions: string[];
  clientId?: number;
  clientPublicId?: string;
  businessName?: string;
  clientType?: 'INDIVIDUAL' | 'BUSINESS';
}

export interface ClientProfile {
  id: number;
  publicId: string;
  clientType: 'INDIVIDUAL' | 'BUSINESS';
  businessName?: string;
  contactPersonName: string;
  contactEmail: string;
  contactPhone?: string;
  panNumber?: string;
  gstin?: string;
  status: string;
  addresses?: Array<{
    id: number;
    addressType: 'REGISTERED' | 'OPERATING' | 'COMMUNICATION' | 'BRANCH';
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
    isPrimary: boolean;
  }>;
}

export type ApplicationStatus =
  | 'DRAFT'
  | 'SUBMITTED'
  | 'PAYMENT_PENDING'
  | 'PAYMENT_CONFIRMED'
  | 'UNDER_REVIEW'
  | 'ASSIGNED'
  | 'IN_PROGRESS'
  | 'QUERY_RAISED'
  | 'QUERY_RESOLVED'
  | 'FILED'
  | 'COMPLETED'
  | 'CANCELLED';

export interface ClientApplication {
  id: number;
  publicId?: string;
  public_id?: string;
  referenceNumber?: string;
  applicationNumber?: string;
  application_number?: string;
  serviceId?: number;
  service_id?: number;
  serviceName?: string;
  service_name?: string;
  serviceCode?: string;
  serviceSlug?: string;
  service_slug?: string;
  title?: string;
  categoryName?: string;
  category_name?: string;
  status: string;
  priority?: string;
  financialYear?: string;
  financial_year?: string;
  assessmentYear?: string;
  assessment_year?: string;
  quotedAmount?: number;
  quoted_amount?: number;
  finalAmount?: number;
  final_amount?: number;
  estimatedFee?: number;
  currency?: string;
  submittedAt?: string;
  submitted_at?: string;
  completedAt?: string;
  completed_at?: string;
  createdAt?: string;
  created_at?: string;
  assignedConsultantName?: string;
  consultant_name?: string;
  notes?: string;
  description?: string;
}

export interface ApplicationDocument {
  id: number;
  publicId: string;
  documentTypeName: string;
  documentTypeCode?: string;
  originalFileName: string;
  fileSize: number;
  mimeType: string;
  status: 'UPLOADED' | 'UNDER_REVIEW' | 'VERIFIED' | 'REJECTED' | 'ARCHIVED';
  uploadedAt: string;
  createdAt: string;
}

export interface ClientInvoice {
  id: number;
  publicId: string;
  paymentReference: string;
  amount: number;
  currency: string;
  status: 'CREATED' | 'PENDING' | 'SUCCESS' | 'FAILED' | 'REFUNDED' | 'CANCELLED';
  paymentGateway: string;
  gatewayTransactionId?: string;
  gateway_transaction_id?: string;
  paymentMethod?: string;
  payment_method?: string;
  applicationReferenceNumber?: string;
  applicationNumber?: string;
  application_number?: string;
  applicationTitle?: string;
  application_title?: string;
  serviceName?: string;
  clientName?: string;
  client_name?: string;
  clientEmail?: string;
  client_email?: string;
  clientPhone?: string;
  client_phone?: string;
  clientGstin?: string;
  client_gstin?: string;
  clientPan?: string;
  client_pan?: string;
  paidAt?: string;
  paid_at?: string;
  createdAt: string;
  created_at?: string;
}
