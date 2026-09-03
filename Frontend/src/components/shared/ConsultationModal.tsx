import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle2, Phone, Mail, Send, Calendar, AlertCircle, Sparkles, ShieldCheck } from 'lucide-react';
import { leadsApi } from '../../api/leads.api';
import { catalogueApi } from '../../api/catalogue.api';
import { analytics } from '../../utils/analytics';
import firmData from '../../data/firm.json';
import { PublicServiceListItem } from '../../types';

interface ConsultationModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultService?: string;
  serviceId?: number | string;
  serviceSlug?: string;
  region?: string;
}

export const ConsultationModal: React.FC<ConsultationModalProps> = ({
  isOpen,
  onClose,
  defaultService = '',
  serviceId,
  serviceSlug,
  region,
}) => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    service: defaultService || 'General Tax Advisory',
    message: '',
    website_hp: '', // Honeypot field for bot spam prevention
  });

  const [availableServices, setAvailableServices] = useState<PublicServiceListItem[]>([]);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  // Sync default service when passed
  useEffect(() => {
    if (defaultService) {
      setFormData((prev) => ({ ...prev, service: defaultService }));
    }
  }, [defaultService]);

  // Focus trap / auto-focus close button when modal opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => closeButtonRef.current?.focus(), 100);
    }
  }, [isOpen]);

  // Load available services for dropdown
  useEffect(() => {
    let isMounted = true;
    catalogueApi
      .getServices({ limit: 120 })
      .then((res) => {
        if (isMounted && res.services) {
          setAvailableServices(res.services);
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // 1. Bot Honeypot check: If filled, silently treat as fake bot submission
    if (formData.website_hp && formData.website_hp.trim().length > 0) {
      setIsSubmitted(true);
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const currentUrl = typeof window !== 'undefined' ? window.location.href : '';
      const selectedItem = availableServices.find(
        (s) => s.name === formData.service || s.slug === formData.service
      );

      // Ensure serviceId is strictly a positive number if present
      const rawServiceId = serviceId !== undefined && serviceId !== null && serviceId !== ''
        ? serviceId
        : selectedItem?.id;
      const parsedServiceId = rawServiceId !== undefined && rawServiceId !== null && rawServiceId !== ''
        ? Number(rawServiceId)
        : undefined;
      const validServiceId =
        parsedServiceId && !isNaN(parsedServiceId) && parsedServiceId > 0
          ? parsedServiceId
          : undefined;

      // Package lead details with landing page attribution
      const finalMessage = [
        formData.message ? `Requirement: ${formData.message}` : null,
        `Landing Page: ${currentUrl}`,
        region ? `Region: ${region}` : null,
        serviceSlug ? `Service Slug: ${serviceSlug}` : null,
      ]
        .filter(Boolean)
        .join(' | ');

      const res = await leadsApi.submit({
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        serviceId: validServiceId,
        serviceInterest: formData.service || defaultService || 'General Consultation',
        message: finalMessage,
      });

      if (res.success) {
        setIsSubmitted(true);

        // Standardized Conversion Tracking (Zero PII payload)
        analytics.consultationBooking({
          serviceId: validServiceId,
          serviceName: formData.service || defaultService,
          serviceSlug,
          region,
        });

        analytics.formSubmission('consultation_modal', formData.service || defaultService);
      } else {
        setErrorMessage(res.message || 'Failed to submit consultation request. Please call us directly.');
      }
    } catch (err: any) {
      const apiErrMsg =
        err.response?.data?.message ||
        err.response?.data?.error?.message ||
        err.message ||
        'Unable to submit inquiry at this time. Please call our direct hotline.';
      setErrorMessage(apiErrMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setIsSubmitted(false);
    setFormData({
      name: '',
      phone: '',
      email: '',
      service: defaultService || 'General Tax Advisory',
      message: '',
      website_hp: '',
    });
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="consultation-modal-title"
          aria-describedby="consultation-modal-desc"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
            aria-hidden="true"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', duration: 0.5 }}
            className="relative w-full max-w-lg rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-2xl z-10 overflow-hidden"
          >
            <div className="absolute -top-24 -right-24 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

            {/* Close Button */}
            <button
              ref={closeButtonRef}
              onClick={onClose}
              className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none"
              aria-label="Close consultation modal"
            >
              <X className="w-5 h-5" />
            </button>

            {isSubmitted ? (
              <div className="text-center py-6">
                <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4 border border-emerald-200">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 id="consultation-modal-title" className="text-2xl font-extrabold text-slate-900 mb-2">
                  Consultation Requested!
                </h3>
                <p id="consultation-modal-desc" className="text-xs sm:text-sm text-slate-600 mb-6 leading-relaxed">
                  Thank you, <span className="text-amber-800 font-bold">{formData.name}</span>. An ANS senior partner will connect with you within 2 business hours.
                </p>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600 mb-6 text-left space-y-1.5">
                  <p><span className="text-slate-900 font-semibold">Direct Hotline:</span> {firmData.phone}</p>
                  <p><span className="text-slate-900 font-semibold">Direct Email:</span> {firmData.email}</p>
                </div>
                <button
                  onClick={handleReset}
                  className="w-full py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-colors shadow-md cursor-pointer focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none"
                >
                  Done
                </button>
              </div>
            ) : (
              <div>
                <div className="flex items-center gap-2 text-amber-800 text-xs font-bold uppercase tracking-wider mb-2">
                  <Calendar className="w-4 h-4 text-amber-600" />
                  <span>Strategic Consultation Booking</span>
                </div>
                <h3 id="consultation-modal-title" className="text-xl sm:text-2xl font-extrabold text-slate-900 mb-1">
                  Book an Advisory Session
                </h3>
                <p id="consultation-modal-desc" className="text-xs text-slate-600 mb-5 font-normal">
                  Speak directly with an ANS Partner to discuss scope, compliance timelines, and execution.
                </p>

                {defaultService && (
                  <div className="mb-4 p-3 rounded-xl bg-amber-50/70 border border-amber-200/80 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
                    <span className="text-xs text-amber-950 font-semibold">
                      Selected Service: <strong className="text-amber-900">{defaultService}</strong>
                    </span>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-3.5">
                  {/* Anti-spam Honeypot (hidden from human visitors) */}
                  <div className="hidden" aria-hidden="true" tabIndex={-1}>
                    <label htmlFor="website_hp">Leave this field blank</label>
                    <input
                      id="website_hp"
                      type="text"
                      name="website_hp"
                      value={formData.website_hp}
                      onChange={(e) => setFormData({ ...formData, website_hp: e.target.value })}
                      tabIndex={-1}
                      autoComplete="off"
                    />
                  </div>

                  <div>
                    <label htmlFor="client-name-input" className="block text-xs font-semibold text-slate-700 mb-1">
                      Your Full Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="client-name-input"
                      type="text"
                      required
                      placeholder="e.g. Rajesh Mehta"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 focus-visible:ring-2 focus-visible:ring-amber-500 transition-colors"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="client-phone-input" className="block text-xs font-semibold text-slate-700 mb-1">
                        Phone Number <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="client-phone-input"
                        type="tel"
                        required
                        placeholder="+91 98765 43210"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 focus-visible:ring-2 focus-visible:ring-amber-500 transition-colors"
                      />
                    </div>
                    <div>
                      <label htmlFor="client-email-input" className="block text-xs font-semibold text-slate-700 mb-1">
                        Email Address <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="client-email-input"
                        type="email"
                        required
                        placeholder="you@company.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 focus-visible:ring-2 focus-visible:ring-amber-500 transition-colors"
                      />
                    </div>
                  </div>

                  {!defaultService && (
                    <div>
                      <label htmlFor="client-service-select" className="block text-xs font-semibold text-slate-700 mb-1">
                        Service Practice of Interest
                      </label>
                      <select
                        id="client-service-select"
                        value={formData.service}
                        onChange={(e) => setFormData({ ...formData, service: e.target.value })}
                        className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 focus-visible:ring-2 focus-visible:ring-amber-500 transition-colors"
                      >
                        <option value="General Tax Advisory">General Corporate & Tax Advisory</option>
                        {availableServices.map((s) => (
                          <option key={s.id} value={s.name}>
                            {s.region === 'UAE' ? '🇦🇪' : '🇮🇳'} {s.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div>
                    <label htmlFor="client-message-input" className="block text-xs font-semibold text-slate-700 mb-1">
                      Brief Requirement / Scope (Optional)
                    </label>
                    <textarea
                      id="client-message-input"
                      rows={2}
                      placeholder="Briefly describe your entity structure, turnover, or deadlines..."
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 focus-visible:ring-2 focus-visible:ring-amber-500 transition-colors resize-none"
                    />
                  </div>

                  {errorMessage && (
                    <div role="alert" className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold">
                      <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                      <span>{errorMessage}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full mt-2 py-3 px-6 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs tracking-wide shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none"
                  >
                    {isSubmitting ? (
                      <span>Scheduling...</span>
                    ) : (
                      <>
                        <span>Confirm Consultation Request</span>
                        <Send className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>

                  <div className="flex items-center justify-center gap-4 pt-1 text-[11px] text-slate-500 font-medium">
                    <span className="flex items-center gap-1"><Phone className="w-3 h-3 text-amber-600" /> {firmData.phone}</span>
                    <span className="flex items-center gap-1"><ShieldCheck className="w-3 h-3 text-amber-600" /> 100% Confidential</span>
                  </div>
                </form>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
