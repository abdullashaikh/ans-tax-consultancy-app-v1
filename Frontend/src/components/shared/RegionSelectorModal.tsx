import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ArrowRight, CheckCircle2 } from "lucide-react";
import { useRegion } from "../../context/RegionContext";
import { useNavigate, useLocation } from "react-router-dom";

export const RegionSelectorModal: React.FC = () => {
  const { showSelector, selectRegion, dismissSelector, region: currentRegion } = useRegion();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSelect = (r: "INDIA" | "UAE") => {
    selectRegion(r);
    // If user is currently on /services or /india or /uae, navigate cleanly
    if (location.pathname === "/services" || location.pathname === "/india" || location.pathname === "/uae") {
      navigate(r === "UAE" ? "/uae" : "/india");
    }
  };

  return (
    <AnimatePresence>
      {showSelector && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
          {/* Backdrop */}
          <motion.div
            key="region-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-md"
            onClick={dismissSelector}
            aria-hidden="true"
          />

          {/* Centered Modal Card */}
          <motion.div
            key="region-modal-card"
            role="dialog"
            aria-modal="true"
            aria-label="Select your country practice"
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 20 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200/80 overflow-hidden my-auto z-10"
          >
            {/* Close Button */}
            <button
              onClick={dismissSelector}
              className="absolute top-4 right-4 p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer z-20"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Top Brand Hero (White Background) */}
            <div className="pt-8 pb-6 px-6 text-center bg-white">
              {/* Centered Logo */}
              <div className="flex justify-center mb-3">
                <div className="p-2 rounded-2xl bg-slate-50 border border-slate-200/80 shadow-sm inline-flex items-center justify-center">
                  <img
                    src="/logo.png"
                    alt="ANS Tax Consultancy Logo"
                    className="h-10 sm:h-12 w-auto object-contain"
                  />
                </div>
              </div>

              {/* Title & Tagline */}
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                Select Your Region
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1 max-w-sm mx-auto">
                Choose your business jurisdiction to view localized tax, compliance, and pricing.
              </p>
            </div>

            {/* Bottom Action Cards (Soft Slate Background) */}
            <div className="bg-slate-50/90 border-t border-slate-200/80 p-5 sm:p-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {/* 1. India Practice Option */}
                <button
                  type="button"
                  onClick={() => handleSelect("INDIA")}
                  className={`group relative flex flex-col justify-between p-4 sm:p-5 rounded-2xl transition-all duration-200 text-left cursor-pointer border-2 ${
                    currentRegion === "INDIA"
                      ? "bg-[#0b1c3d] text-white border-amber-400 shadow-lg shadow-blue-950/20 ring-2 ring-amber-400/30"
                      : "bg-[#0f244a] hover:bg-[#0b1c3d] text-white border-[#0f244a] hover:border-amber-400 shadow-md hover:shadow-xl"
                  }`}
                >
                  <div className="flex items-center justify-between w-full mb-3">
                    <span className="text-3xl leading-none" role="img" aria-label="India flag">🇮🇳</span>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">
                      90 Services
                    </span>
                  </div>

                  <div>
                    <div className="text-base sm:text-lg font-black text-white group-hover:text-amber-300 transition-colors flex items-center gap-1.5">
                      <span>Go to India Site</span>
                      <ArrowRight className="w-4 h-4 text-amber-400 group-hover:translate-x-1 transition-transform" />
                    </div>
                    <p className="text-[11px] text-slate-300 font-medium mt-1">
                      GST · ITR · MCA · Trademark (₹ INR)
                    </p>
                  </div>
                </button>

                {/* 2. UAE Practice Option */}
                <button
                  type="button"
                  onClick={() => handleSelect("UAE")}
                  className={`group relative flex flex-col justify-between p-4 sm:p-5 rounded-2xl transition-all duration-200 text-left cursor-pointer border-2 ${
                    currentRegion === "UAE"
                      ? "bg-emerald-50 text-slate-900 border-emerald-500 shadow-lg shadow-emerald-500/10 ring-2 ring-emerald-500/30"
                      : "bg-white hover:bg-emerald-50/60 text-slate-900 border-slate-200 hover:border-emerald-400 shadow-sm hover:shadow-lg"
                  }`}
                >
                  <div className="flex items-center justify-between w-full mb-3">
                    <span className="text-3xl leading-none" role="img" aria-label="UAE flag">🇦🇪</span>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                      15 Services
                    </span>
                  </div>

                  <div>
                    <div className="text-base sm:text-lg font-black text-slate-900 group-hover:text-emerald-700 transition-colors flex items-center gap-1.5">
                      <span>Visit UAE Site</span>
                      <ArrowRight className="w-4 h-4 text-emerald-600 group-hover:translate-x-1 transition-transform" />
                    </div>
                    <p className="text-[11px] text-slate-500 font-medium mt-1">
                      Corporate Tax · VAT · ADGM (AED)
                    </p>
                  </div>
                </button>
              </div>

              {/* Bottom Micro Info */}
              <div className="mt-4 pt-3.5 border-t border-slate-200/60 flex items-center justify-center gap-1.5 text-center">
                <CheckCircle2 className="w-3.5 h-3.5 text-amber-600 flex-shrink-0" />
                <p className="text-[11px] text-slate-500 font-medium">
                  Preference saved automatically. Switch anytime from the header.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
