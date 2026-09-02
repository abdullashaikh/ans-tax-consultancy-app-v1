import React from 'react';
import { motion } from 'framer-motion';
import { AnimatedCounter } from '../shared/AnimatedCounter';
import statsData from '../../data/stats.json';
import { StatItem } from '../../types';
import { useRegion } from '../../context/RegionContext';

const UAE_STATS: StatItem[] = [
  { id: '1', value: 15, suffix: '+', label: 'UAE Core Services', description: 'FTA Corporate Tax & VAT' },
  { id: '2', value: 99.8, suffix: '%', label: 'FTA Compliance Rate', description: 'Zero penalty filing history' },
  { id: '3', value: 500, suffix: '+', label: 'UAE & GCC Clients', description: 'Mainland & Freezone entities' },
  { id: '4', value: 100, suffix: '%', label: 'On-Time Return Filings', description: 'Strict statutory timeline adherence' },
  { id: '5', value: 9, suffix: '%', label: 'Optimized Corporate Tax', description: 'QFZP and corporate relief strategy' },
];

export const StatsBar: React.FC = () => {
  const { region } = useRegion();
  const isUae = region === 'UAE';
  const displayStats = isUae ? UAE_STATS : (statsData as StatItem[]);

  return (
    <section className="py-16 sm:py-24 bg-gradient-to-b from-slate-50 via-amber-50/20 to-white border-y border-slate-200/80 relative overflow-hidden">
      {/* Background Subtle Ambient Glows */}
      <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-96 h-96 bg-amber-400/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-1/2 right-1/4 -translate-y-1/2 w-96 h-96 bg-blue-400/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-50 text-amber-900 border border-amber-200/80 shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
            <span>Measurable Pedigree</span>
          </div>

          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight mt-3">
            {isUae ? (
              <>
                Delivering High-Impact Outcomes Across{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-600 to-amber-700">
                  UAE & GCC Enterprises
                </span>
              </>
            ) : (
              <>
                Delivering High-Impact Outcomes Across{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-600 to-amber-700">
                  Indian Commerce
                </span>
              </>
            )}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-2 font-medium max-w-xl mx-auto">
            Proven track record of statutory precision, rapid processing, and enterprise trust.
          </p>
        </div>

        {/* Stat Cards Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-6">
          {displayStats.map((stat, idx) => (
            <motion.div
              key={stat.id}
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: idx * 0.07 }}
              className={`relative flex flex-col items-center text-center p-5 sm:p-7 rounded-3xl bg-white border border-slate-200/90 shadow-sm hover:shadow-xl hover:border-amber-400 transition-all duration-300 group hover:-translate-y-1.5 overflow-hidden ${
                idx === displayStats.length - 1 && displayStats.length % 2 !== 0 ? 'col-span-2 md:col-span-1' : ''
              }`}
            >
              {/* Card Top Gold Hover Line */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-400 via-amber-500 to-amber-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

              {/* Number Value */}
              <div className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 group-hover:text-amber-600 transition-colors tracking-tight">
                <AnimatedCounter
                  value={stat.value}
                  suffix={stat.suffix}
                  decimals={stat.value % 1 !== 0 ? 1 : 0}
                />
              </div>

              {/* Metric Label */}
              <h3 className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-amber-800 transition-colors mt-2.5 leading-snug">
                {stat.label}
              </h3>

              {/* Description */}
              <p className="text-[11px] text-slate-500 mt-1.5 leading-snug hidden sm:block font-medium">
                {stat.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
