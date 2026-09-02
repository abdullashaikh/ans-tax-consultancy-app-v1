import React, { useState } from 'react';
import { MessageSquare, Mail, Phone, X, Sparkles, MessageCircle } from 'lucide-react';
import firmData from '../../data/firm.json';

export const DesktopFloatingContact: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <aside aria-label="Direct Tax Advisor Hotline" className="hidden sm:flex fixed bottom-6 right-6 z-40 flex-col items-end gap-3">
      {/* Hotline Popup Menu */}
      {isOpen && (
        <div className="bg-white/95 backdrop-blur-md rounded-3xl p-5 shadow-2xl shadow-slate-950/20 border border-slate-200/90 w-80 space-y-3.5 animate-in fade-in slide-in-from-bottom-4 duration-200">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <div className="flex items-center gap-2 text-xs font-extrabold text-slate-900">
              <div className="w-5 h-5 rounded-md bg-amber-500/20 flex items-center justify-center text-amber-600">
                <Sparkles className="w-3.5 h-3.5" />
              </div>
              <span>Chartered Advisory Hotline</span>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-slate-400 hover:text-slate-700 p-1.5 rounded-full hover:bg-slate-100 transition-colors cursor-pointer"
              aria-label="Close hotline options"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-2 text-xs">
            {/* WhatsApp */}
            <a
              href="https://wa.me/917041512939"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 p-3 rounded-2xl bg-gradient-to-r from-emerald-50 to-emerald-100/60 text-emerald-950 hover:from-emerald-100 hover:to-emerald-200/80 border border-emerald-200/80 font-bold transition-all group shadow-xs"
            >
              <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform">
                <MessageSquare className="w-4 h-4 fill-current" />
              </div>
              <div className="truncate">
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] uppercase font-bold text-emerald-700 tracking-wider">Fast Response</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                </div>
                <span className="text-xs font-black text-emerald-950 block">Chat on WhatsApp</span>
              </div>
            </a>

            {/* Email */}
            <a
              href={`mailto:${firmData.email}`}
              className="flex items-center gap-3 p-3 rounded-2xl bg-gradient-to-r from-amber-50 to-amber-100/60 text-amber-950 hover:from-amber-100 hover:to-amber-200/80 border border-amber-200/80 font-bold transition-all group shadow-xs"
            >
              <div className="w-9 h-9 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform">
                <Mail className="w-4 h-4" />
              </div>
              <div className="truncate">
                <span className="text-[10px] uppercase font-bold text-amber-800 tracking-wider block">Official Advisory</span>
                <span className="text-xs font-black text-slate-900 truncate block">{firmData.email}</span>
              </div>
            </a>

            {/* Phone */}
            <a
              href={`tel:${firmData.phone}`}
              className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 text-slate-900 hover:bg-slate-100 border border-slate-200/80 font-bold transition-all group shadow-xs"
            >
              <div className="w-9 h-9 rounded-xl bg-slate-900 text-amber-400 flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform">
                <Phone className="w-4 h-4" />
              </div>
              <div className="truncate">
                <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider block">Office Line</span>
                <span className="text-xs font-black text-slate-900 block">{firmData.phone}</span>
              </div>
            </a>
          </div>
        </div>
      )}

      {/* Single Sleek Circular Floating Launcher Icon */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="relative w-14 h-14 rounded-full bg-gradient-to-br from-slate-900 via-[#0b1429] to-slate-900 text-white flex items-center justify-center shadow-xl shadow-amber-500/20 hover:shadow-amber-500/40 hover:scale-110 active:scale-95 transition-all cursor-pointer ring-2 ring-amber-400/80 hover:ring-amber-300 group"
        aria-label="Open advisor contact hotline"
      >
        {/* Subtle Ambient Pulse Ring */}
        <span className="absolute -inset-1 rounded-full bg-amber-400 opacity-20 blur-xs animate-pulse pointer-events-none group-hover:opacity-40 transition-opacity" />

        {/* Live Online Green Status Badge */}
        <span className="absolute top-0 right-0 w-3.5 h-3.5 rounded-full bg-emerald-500 ring-2 ring-white shadow-xs z-10 flex items-center justify-center">
          <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
        </span>

        {isOpen ? (
          <X className="w-6 h-6 text-amber-400 transition-transform duration-200 rotate-90" />
        ) : (
          <MessageCircle className="w-6 h-6 text-amber-400 group-hover:scale-110 transition-transform duration-200" />
        )}
      </button>
    </aside>
  );
};
