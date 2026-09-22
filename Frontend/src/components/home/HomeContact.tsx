import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Phone, 
  Mail, 
  MessageSquare, 
  MapPin, 
  Clock, 
  Send, 
  CheckCircle2, 
  Sparkles, 
  Calendar, 
  ShieldCheck 
} from 'lucide-react';
import { SectionHeading } from '../shared/SectionHeading';
import { leadsApi } from '../../api/leads.api';
import { useToast } from '../../context/ToastContext';
import { useRegion } from '../../context/RegionContext';
import firmData from '../../data/firm.json';

export const HomeContact: React.FC = () => {
  const { region } = useRegion();
  const isIndia = region === 'INDIA' || !region;
  const { showSuccess, showError } = useToast();

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    service: 'General Tax & Compliance Inquiry',
    message: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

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
        serviceInterest: formData.service,
        message: formData.message.trim(),
      });

      setIsSubmitted(true);
      showSuccess('Thank you! Your consultation request has been received. Our senior advisor will contact you within 2 hours.');
    } catch (err: any) {
      showError(err.response?.data?.message || 'Failed to submit inquiry. Please call or WhatsApp us directly.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact-options" className="py-16 sm:py-24 bg-white border-t border-slate-200 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <SectionHeading
          badge="Get in Touch"
          title="Direct Advisory &"
          highlightedText="Consultation Options"
          subtitle="Speak directly with our chartered tax consultants and regulatory advisors for India (Delhi NCR) and the UAE (Dubai). We respond promptly via Phone, WhatsApp, or scheduled consultation."
          align="center"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 mt-12 sm:mt-16 items-start">
          {/* Left Column: Direct Contact Channels (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            {/* WhatsApp Priority Card */}
            <a
              href="https://wa.me/917041512939"
              target="_blank"
              rel="noopener noreferrer"
              className="p-6 rounded-3xl bg-gradient-to-br from-emerald-900 to-emerald-950 text-white border border-emerald-700/50 shadow-lg hover:shadow-xl hover:scale-[1.01] transition-all flex items-center justify-between group cursor-pointer"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">Live WhatsApp Hotline</span>
                </div>
                <h4 className="text-lg font-black text-white">+91-7041512939</h4>
                <p className="text-xs text-emerald-200/80">Average response time under 15 minutes</p>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-emerald-800/60 border border-emerald-500/40 flex items-center justify-center text-emerald-300 group-hover:scale-110 transition-transform">
                <MessageSquare className="w-6 h-6 fill-current" />
              </div>
            </a>

            {/* Direct Channels Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <a
                href={`tel:${firmData.phone}`}
                className="p-5 rounded-2xl bg-slate-50 border border-slate-200 hover:border-amber-400 hover:bg-white transition-all group"
              >
                <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 mb-3 group-hover:bg-amber-100 transition-colors">
                  <Phone className="w-4 h-4" />
                </div>
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Direct Phone</span>
                <span className="text-sm font-black text-slate-900">{firmData.phone}</span>
              </a>

              <a
                href={`mailto:${firmData.email}`}
                className="p-5 rounded-2xl bg-slate-50 border border-slate-200 hover:border-amber-400 hover:bg-white transition-all group"
              >
                <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 mb-3 group-hover:bg-amber-100 transition-colors">
                  <Mail className="w-4 h-4" />
                </div>
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Official Email</span>
                <span className="text-sm font-black text-slate-900 truncate block">{firmData.email}</span>
              </a>
            </div>

            {/* Practice Presence & Registered Office */}
            <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200 space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-amber-600" />
                <span>Practice Locations & Office</span>
              </h4>

              <div className="space-y-3 text-xs">
                <div className="p-3 bg-white rounded-xl border border-slate-200/80">
                  <strong className="text-slate-900 block font-bold">🇮🇳 Registered Corporate Office (Delhi, India)</strong>
                  <span className="text-slate-600 leading-relaxed block">{firmData.address}</span>
                  <span className="text-[11px] text-amber-800 font-medium mt-1 block">Serving East Delhi, Central Delhi, South Delhi, West Delhi, North Delhi & Delhi NCR</span>
                </div>

                <div className="p-3 bg-white rounded-xl border border-slate-200/80">
                  <strong className="text-slate-900 block font-bold">🇦🇪 UAE Practice Desk (Dubai, UAE)</strong>
                  <span className="text-slate-600 leading-relaxed block">Cross-Border Corporate Advisory & FTA Compliance</span>
                  <span className="text-[11px] text-emerald-800 font-medium mt-1 block">Specialized digital advisory for Mainland & Free Zone enterprises across Dubai & UAE</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Fullwidth Consultation Form (7 cols) */}
          <div className="lg:col-span-7 bg-slate-900 text-white rounded-3xl p-6 sm:p-10 border border-slate-800 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 space-y-6">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/10 border border-amber-400/20 text-amber-400 text-xs font-bold">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Request an Expert Consultation</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-black text-white">Book a 1-on-1 Advisory Session</h3>
                <p className="text-xs text-slate-300">
                  Submit your details below and our practice lead will analyze your tax or corporate compliance requirements.
                </p>
              </div>

              {isSubmitted ? (
                <div className="p-8 rounded-2xl bg-emerald-950/80 border border-emerald-500/40 text-center space-y-3">
                  <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
                  <h4 className="text-base font-bold text-white">Consultation Request Submitted</h4>
                  <p className="text-xs text-emerald-200 max-w-md mx-auto">
                    We have received your case details. A chartered tax consultant will call or message you shortly.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setIsSubmitted(false);
                      setFormData({ name: '', phone: '', email: '', service: 'General Tax & Compliance Inquiry', message: '' });
                    }}
                    className="px-5 py-2 rounded-xl bg-white text-slate-950 text-xs font-bold hover:bg-slate-100 cursor-pointer"
                  >
                    Submit Another Inquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-slate-200">Full Name *</label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="e.g. Rahul Sharma / John Doe"
                        className="w-full px-4 py-3 rounded-xl bg-slate-800/90 border border-slate-700 text-white placeholder:text-slate-500 text-xs sm:text-sm focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 outline-none transition-all"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-slate-200">Phone / WhatsApp Number *</label>
                      <input
                        type="tel"
                        required
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="+91 / +971 phone number"
                        className="w-full px-4 py-3 rounded-xl bg-slate-800/90 border border-slate-700 text-white placeholder:text-slate-500 text-xs sm:text-sm focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-slate-200">Email Address (Optional)</label>
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="you@company.com"
                        className="w-full px-4 py-3 rounded-xl bg-slate-800/90 border border-slate-700 text-white placeholder:text-slate-500 text-xs sm:text-sm focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 outline-none transition-all"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-slate-200">Practice Area / Service</label>
                      <select
                        value={formData.service}
                        onChange={(e) => setFormData({ ...formData, service: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl bg-slate-800/90 border border-slate-700 text-white text-xs sm:text-sm focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 outline-none transition-all cursor-pointer"
                      >
                        <option value="GST Registration & Filing">GST Registration &amp; Monthly Filing</option>
                        <option value="Income Tax Return (ITR)">Income Tax Return (ITR)</option>
                        <option value="Company / LLP Incorporation">Company / LLP Incorporation</option>
                        <option value="UAE Corporate Tax (9%)">UAE Corporate Tax (9%)</option>
                        <option value="UAE VAT 201 Filing">UAE VAT 201 Filing</option>
                        <option value="UAE Mainland / Freezone Setup">UAE Mainland / Freezone Setup</option>
                        <option value="Monthly Accounting Retainer">Monthly Accounting Retainer</option>
                        <option value="Tax Notice / Departmental Scrutiny">Tax Notice / Departmental Scrutiny</option>
                        <option value="General Tax & Compliance Inquiry">Other Consultation</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-200">Case Details / Requirements</label>
                    <textarea
                      rows={3}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="Briefly describe your business entity, filing requirements, or questions..."
                      className="w-full px-4 py-3 rounded-xl bg-slate-800/90 border border-slate-700 text-white placeholder:text-slate-500 text-xs sm:text-sm focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 outline-none transition-all resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-500 to-amber-400 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-black text-sm uppercase tracking-wider shadow-lg shadow-amber-500/20 disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer transition-all hover:scale-[1.01]"
                  >
                    {isSubmitting ? (
                      <span>Sending Request...</span>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Book Free 1-on-1 Consultation</span>
                      </>
                    )}
                  </button>

                  <p className="text-[11px] text-slate-400 text-center flex items-center justify-center gap-1.5 pt-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                    <span>Your financial information is kept strictly confidential under NDA.</span>
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
