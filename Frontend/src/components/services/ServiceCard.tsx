import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Calculator,
  ShieldCheck,
  Receipt,
  TrendingUp,
  Building2,
  Layers,
  ReceiptText,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { ServiceItem } from '../../types';

const iconMap: Record<string, React.ReactNode> = {
  Calculator: <Calculator className="w-6 sm:w-7 h-6 sm:h-7 text-amber-600" />,
  ShieldCheck: <ShieldCheck className="w-6 sm:w-7 h-6 sm:h-7 text-amber-600" />,
  Receipt: <Receipt className="w-6 sm:w-7 h-6 sm:h-7 text-amber-600" />,
  ReceiptText: <ReceiptText className="w-6 sm:w-7 h-6 sm:h-7 text-amber-600" />,
  Building2: <Building2 className="w-6 sm:w-7 h-6 sm:h-7 text-amber-600" />,
  Layers: <Layers className="w-6 sm:w-7 h-6 sm:h-7 text-amber-600" />,
  TrendingUp: <TrendingUp className="w-6 sm:w-7 h-6 sm:h-7 text-amber-600" />,
};

interface ServiceCardProps {
  service: ServiceItem;
  index: number;
}

export const ServiceCard: React.FC<ServiceCardProps> = ({ service, index }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 25 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-30px' }}
      transition={{ duration: 0.4, delay: (index % 4) * 0.08 }}
      className="group relative flex flex-col justify-between rounded-2xl sm:rounded-3xl bg-white border border-slate-200 hover:border-amber-400 p-4 sm:p-6 transition-all duration-300 hover:-translate-y-1.5 shadow-2xs hover:shadow-xl overflow-hidden"
    >
      {/* Top ambient hover glow */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl group-hover:bg-amber-500/20 transition-all duration-500 pointer-events-none" />

      <div>
        {/* Icon & Price Header */}
        <div className="flex items-center justify-between gap-2 mb-3 sm:mb-4">
          <div className="p-2.5 sm:p-3 rounded-2xl bg-amber-50 border border-amber-200/80 group-hover:bg-amber-100 group-hover:scale-105 transition-all duration-300 shrink-0">
            {iconMap[service.icon] || <Sparkles className="w-5 sm:w-6 h-5 sm:h-6 text-amber-600" />}
          </div>
          {service.priceStarting ? (
            <span className="text-[11px] sm:text-xs font-black px-2.5 py-1 rounded-full bg-amber-50 text-amber-900 border border-amber-200 shadow-2xs text-right">
              Starts {service.priceStarting}
            </span>
          ) : (
            <span className="text-[10px] sm:text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
              Custom Quote
            </span>
          )}
        </div>

        {/* Title */}
        <h3 className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-amber-700 transition-colors leading-snug">
          {service.title}
        </h3>

        {/* Short Description */}
        <p className="mt-1.5 text-xs text-slate-600 leading-relaxed font-normal line-clamp-2">
          {service.shortDescription}
        </p>

        {/* Sample offerings list */}
        {service.offerings && service.offerings.length > 0 && (
          <div className="mt-4 pt-3 border-t border-slate-100 space-y-1.5">
            {service.offerings.slice(0, 2).map((offering, oIdx) => (
              <div key={oIdx} className="flex items-start gap-2 text-[11px] sm:text-xs text-slate-600">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" />
                <span className="font-medium text-slate-700 group-hover:text-slate-900 transition-colors truncate">
                  {offering.title}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Action Footer: View Details button */}
      <div className="mt-5 pt-3 border-t border-slate-100">
        <Link
          to={`/${(service.country || 'india').toLowerCase()}/${service.slug}`}
          className="inline-flex items-center justify-between w-full px-3 py-2 rounded-xl bg-slate-50 hover:bg-amber-50 border border-slate-200/80 hover:border-amber-300 text-xs font-bold text-slate-800 group-hover:text-amber-900 transition-all"
        >
          <span>View Details & Packages</span>
          <ArrowRight className="w-3.5 h-3.5 text-amber-600 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>
    </motion.div>
  );
};
