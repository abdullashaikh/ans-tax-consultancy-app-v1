import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, HelpCircle, MessageSquare, Phone } from 'lucide-react';
import { SectionHeading } from '../shared/SectionHeading';
import { useRegion } from '../../context/RegionContext';

const FAQ_ITEMS = [
  {
    q: 'How are professional advisory fees separated from government statutory fees?',
    a: 'We believe in 100% financial transparency. ANS Tax Consultancy lists the professional advisory fee for legal preparation, drafting, filing, and audit. All mandatory statutory challans (MCA SPICe+, GST portal fees, UAE FTA EmaraTax, Class 3 DSC token hardware, and state stamp duties) are itemized separately and billed at exact government receipt actuals.',
  },
  {
    q: 'Can you handle both Indian and UAE compliance for cross-border businesses?',
    a: 'Yes. Our dual-jurisdiction practice specializes in cross-border structuring between India and the UAE (Dubai / Abu Dhabi). We manage Indian GST, ROC, and ITR compliance while simultaneously ensuring UAE 9% Corporate Tax, VAT 201, Economic Substance Regulations (ESR), and Transfer Pricing requirements are fully aligned.',
  },
  {
    q: 'What is the standard turnaround time for GST and Company Registrations?',
    a: 'GST registration applications are typically prepared and submitted within 24 to 48 hours, with government ARN issued immediately. Private Limited and LLP incorporations (including name RUN approval, SPICe+ Part B, and DSC issuance) take between 5 to 7 business days subject to MCA approval.',
  },
  {
    q: 'How does your monthly accounting and GST retainer model work?',
    a: 'Under our monthly retainer, our dedicated accountants reconcile your bank statements, review purchase/sales invoices, compute monthly GSTR-1 & GSTR-3B filings, match GSTR-2B Input Tax Credit, and provide quarterly management MIS reports with ongoing advisory.',
  },
  {
    q: 'How do I submit my financial documents securely?',
    a: 'Clients upload documents directly via our encrypted client portal or through dedicated WhatsApp/Email channels. All files are stored in private AWS S3 cloud storage with AES-256 server-side encryption and are never exposed publicly.',
  },
];

export const HomeFaq: React.FC = () => {
  const { region } = useRegion();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggleFaq = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section id="faq" className="py-16 sm:py-24 bg-slate-50 border-t border-slate-200 relative overflow-hidden">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <SectionHeading
          badge="Frequently Asked Questions"
          title="Clear Answers to"
          highlightedText="Common Questions"
          subtitle="Everything you need to know about our professional advisory scopes, statutory fees, filing timelines, and cross-border compliance."
          align="center"
        />

        <div className="mt-10 sm:mt-14 space-y-3.5">
          {FAQ_ITEMS.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={index}
                className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
                  isOpen
                    ? 'bg-white border-amber-300 shadow-md ring-1 ring-amber-400/20'
                    : 'bg-white/80 border-slate-200 hover:border-slate-300 hover:bg-white'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleFaq(index)}
                  className="w-full text-left p-5 sm:p-6 flex items-center justify-between gap-4 cursor-pointer"
                  aria-expanded={isOpen}
                >
                  <span className="font-bold text-slate-900 text-sm sm:text-base leading-snug">
                    {faq.q}
                  </span>
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-transform duration-300 ${
                      isOpen ? 'rotate-180 bg-amber-500 text-slate-950' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                    >
                      <div className="px-5 sm:px-6 pb-5 sm:pb-6 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                        {faq.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {/* Still have questions */}
        <div className="mt-12 p-6 rounded-3xl bg-white border border-slate-200 text-center flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
          <div className="text-left space-y-1">
            <h4 className="text-sm font-bold text-slate-900">Have a specific tax query or unique case?</h4>
            <p className="text-xs text-slate-500">Our senior tax consultants are available for direct review.</p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <a
              href="https://wa.me/917041512939"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Ask on WhatsApp</span>
            </a>
            <a
              href="tel:+917041512939"
              className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Call +91-7041512939</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
