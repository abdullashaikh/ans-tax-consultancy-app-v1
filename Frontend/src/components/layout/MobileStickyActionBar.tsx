import React, { useState } from 'react';
import { Phone, MessageSquare, Calendar } from 'lucide-react';
import { ConsultationModal } from '../shared/ConsultationModal';

export const MobileStickyActionBar: React.FC = () => {
  const [isConsultOpen, setIsConsultOpen] = useState(false);

  return (
    <>
      <div className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] p-2 px-3 flex items-center gap-2">
        {/* Call Button */}
        <a
          href="tel:+917041512939"
          className="flex-1 py-2.5 px-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center justify-center gap-1.5 transition-all active:scale-95 border border-slate-200/80"
          aria-label="Call ANS Tax Consultancy"
        >
          <Phone className="w-3.5 h-3.5 text-amber-600 shrink-0" />
          <span>Call</span>
        </a>

        {/* WhatsApp Button */}
        <a
          href="https://wa.me/917041512939"
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 py-2.5 px-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all active:scale-95 shadow-xs"
          aria-label="Chat on WhatsApp"
        >
          <MessageSquare className="w-3.5 h-3.5 fill-current shrink-0" />
          <span>WhatsApp</span>
        </a>

        {/* Book Consultation Button */}
        <button
          type="button"
          onClick={() => setIsConsultOpen(true)}
          className="flex-[1.4] py-2.5 px-2 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 transition-all active:scale-95 shadow-md shadow-amber-500/20 cursor-pointer"
          aria-label="Book a consultation"
        >
          <Calendar className="w-3.5 h-3.5 text-slate-950 shrink-0" />
          <span>Consult</span>
        </button>
      </div>

      {/* Quick Consultation Modal */}
      <ConsultationModal
        isOpen={isConsultOpen}
        onClose={() => setIsConsultOpen(false)}
        defaultService="General Tax Advisory & Consultation"
      />
    </>
  );
};
