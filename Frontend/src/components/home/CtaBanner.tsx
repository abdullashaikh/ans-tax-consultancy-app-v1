import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Phone, Calendar, Sparkles, CheckCircle2 } from 'lucide-react';
import { Button } from '../shared/Button';
import { ConsultationModal } from '../shared/ConsultationModal';
import { useRegion } from '../../context/RegionContext';
import firmData from '../../data/firm.json';

export const CtaBanner: React.FC = () => {
  const [isConsultOpen, setIsConsultOpen] = useState(false);
  const { region } = useRegion();
  const isUae = region === 'UAE';

  return (
    <section className="py-16 sm:py-24 bg-white relative overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] sm:w-[800px] h-[250px] sm:h-[350px] bg-amber-400/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.6 }}
          className="relative rounded-3xl p-6 sm:p-12 md:p-16 bg-gradient-to-br from-amber-50/60 via-white to-amber-50/30 border-2 border-amber-200/90 shadow-[0_20px_50px_rgba(217,119,6,0.08)] overflow-hidden"
        >
          {/* Top Gold Trim */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600" />
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center">
            
            {/* Left text */}
            <div className="lg:col-span-8 space-y-3 sm:space-y-4 text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] sm:text-xs font-bold uppercase tracking-wider bg-amber-100 text-amber-900 border border-amber-300/80 shadow-xs">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                <span>Start With A Free 30-Minute Diagnostic</span>
              </div>

              <h2 className="text-xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
                Ready to Simplify Your Finances &amp;{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-600 to-amber-700 block sm:inline">
                  Eliminate Compliance Risk?
                </span>
              </h2>

              <p className="text-xs sm:text-base text-slate-600 max-w-2xl leading-relaxed font-normal">
                {isUae
                  ? 'Connect with our senior partners today. Whether you require FTA-compliant corporate tax filings (9%), VAT optimization (5%), ADGM / DIFC compliance, or business formation in Dubai, ANS delivers.'
                  : 'Connect with our senior partners today. Whether you require flawless statutory audit, complex direct tax litigation, GST optimization, or full Virtual CFO steering, ANS delivers.'}
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3 sm:gap-6 text-xs sm:text-sm text-slate-700 font-semibold">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0" />
                  Direct Partner Access
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0" />
                  NDA Confidentiality
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0" />
                  Fast Turnaround
                </span>
              </div>
            </div>

            {/* Right CTAs */}
            <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3 justify-end pt-2 lg:pt-0">
              <Button
                variant="primary"
                size="lg"
                onClick={() => setIsConsultOpen(true)}
                icon={<Calendar className="w-5 h-5 text-slate-950" />}
                iconPosition="left"
                className="w-full text-center shadow-md bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold"
              >
                Schedule Consultation
              </Button>

              <Button
                variant="secondary"
                size="lg"
                href={`tel:${firmData.phone}`}
                icon={<Phone className="w-4 h-4 text-amber-700" />}
                iconPosition="left"
                className="w-full text-center bg-white hover:bg-amber-50/50 border border-slate-300 text-slate-800 font-bold shadow-xs"
              >
                Call: {firmData.phone}
              </Button>
            </div>

          </div>
        </motion.div>
      </div>

      <ConsultationModal
        isOpen={isConsultOpen}
        onClose={() => setIsConsultOpen(false)}
      />
    </section>
  );
};
