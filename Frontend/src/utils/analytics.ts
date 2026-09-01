/**
 * ANS Tax Consultancy — Centralized Analytics & Conversion Event Tracking
 * Compliant with SOM Privacy & Attribution Standards (Zero PII leakage)
 */

export type ConversionEventName =
  | 'form_submission'
  | 'successful_call'
  | 'whatsapp_click'
  | 'consultation_booking'
  | 'document_upload'
  | 'price_view'
  | 'checkout_start'
  | 'payment_complete';

export interface BaseEventParams {
  service_id?: number | string;
  service_name?: string;
  service_slug?: string;
  region?: 'INDIA' | 'UAE' | string;
  currency?: string;
  effective_price?: number | string;
  page_path?: string;
  source?: string;
  [key: string]: any;
}

// Prohibited PII keys to safeguard client data
const SENSITIVE_KEYS = [
  'email',
  'phone',
  'phoneNumber',
  'pan',
  'panNumber',
  'aadhaar',
  'aadhaarNumber',
  'gstin',
  'password',
  'token',
  'bank',
  'accountNumber',
  'ifsc',
  'files',
  'documents',
];

/**
 * Sanitizes event parameters removing any accidental PII leakage
 */
function sanitizeParams(params?: Record<string, any>): Record<string, any> {
  if (!params) return {};
  const cleaned: Record<string, any> = {};

  for (const [key, value] of Object.entries(params)) {
    const isSensitive = SENSITIVE_KEYS.some((sensitive) =>
      key.toLowerCase().includes(sensitive.toLowerCase())
    );
    if (!isSensitive && value !== undefined && value !== null) {
      cleaned[key] = value;
    }
  }

  // Inject current path
  if (typeof window !== 'undefined') {
    cleaned.page_path = window.location.pathname;
    cleaned.timestamp = new Date().toISOString();
  }

  return cleaned;
}

/**
 * Central event dispatcher
 */
export function trackEvent(eventName: ConversionEventName, params?: BaseEventParams): void {
  const safeParams = sanitizeParams(params);

  // 1. Google Tag Manager / dataLayer push
  if (typeof window !== 'undefined') {
    (window as any).dataLayer = (window as any).dataLayer || [];
    (window as any).dataLayer.push({
      event: eventName,
      ...safeParams,
    });
  }

  // 2. Custom Event for internal listeners / debugging
  if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
    const customEvent = new CustomEvent('ans_analytics_event', {
      detail: { event: eventName, ...safeParams },
    });
    window.dispatchEvent(customEvent);
  }

  if (import.meta.env?.DEV) {
    console.debug(`[Analytics Event] ${eventName}:`, safeParams);
  }
}

/**
 * Helper convenience methods
 */
export const analytics = {
  track: trackEvent,

  priceView(params: {
    serviceId?: number;
    serviceName?: string;
    serviceSlug?: string;
    region?: string;
    currency?: string;
    effectivePrice?: number | string;
  }) {
    trackEvent('price_view', {
      service_id: params.serviceId,
      service_name: params.serviceName,
      service_slug: params.serviceSlug,
      region: params.region,
      currency: params.currency,
      effective_price: params.effectivePrice,
    });
  },

  consultationBooking(params: {
    serviceId?: number;
    serviceName?: string;
    serviceSlug?: string;
    region?: string;
  }) {
    trackEvent('consultation_booking', {
      service_id: params.serviceId,
      service_name: params.serviceName,
      service_slug: params.serviceSlug,
      region: params.region,
    });
  },

  formSubmission(formName: string, serviceContext?: string) {
    trackEvent('form_submission', {
      form_name: formName,
      service_name: serviceContext,
    });
  },

  callClick(phoneNumber: string, context?: string) {
    trackEvent('successful_call', {
      context: context || 'hotline',
      target: 'phone',
    });
  },

  whatsappClick(context?: string, serviceSlug?: string) {
    trackEvent('whatsapp_click', {
      context: context || 'whatsapp_button',
      service_slug: serviceSlug,
    });
  },

  documentUpload(docType?: string, applicationNumber?: string) {
    trackEvent('document_upload', {
      doc_type: docType || 'kyc_proof',
      application_ref: applicationNumber,
    });
  },

  checkoutStart(params: {
    amount: number;
    currency: string;
    serviceName?: string;
  }) {
    trackEvent('checkout_start', {
      amount: params.amount,
      currency: params.currency,
      service_name: params.serviceName,
    });
  },

  paymentComplete(params: {
    amount: number;
    currency: string;
    invoiceNumber?: string;
  }) {
    trackEvent('payment_complete', {
      amount: params.amount,
      currency: params.currency,
      invoice_number: params.invoiceNumber,
    });
  },
};
