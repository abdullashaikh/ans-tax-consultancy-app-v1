import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Home, ArrowLeft, Search, Sparkles } from 'lucide-react';
import { Button } from '../components/shared/Button';
import { SEO } from '../components/shared/SEO';

export const NotFound: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/services?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/services');
    }
  };

  return (
    <>
      <SEO
        title="Page Not Found | ANS Tax Consultancy"
        description="The requested page could not be located. Explore our complete tax, GST, and corporate services catalogue."
        canonicalPath="/404"
        noindex={true}
      />

      <div className="min-h-[75vh] flex items-center justify-center px-4 py-20 text-center bg-slate-50">
        <div className="max-w-lg mx-auto space-y-6 bg-white p-8 sm:p-10 rounded-3xl border border-slate-200 shadow-sm">
          <span className="text-6xl sm:text-7xl font-extrabold font-mono text-amber-600">
            404
          </span>
          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Page Not Found
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
              The page or service you are looking for might have been moved, updated, or does not exist.
            </p>
          </div>

          {/* Search bar */}
          <form onSubmit={handleSearch} className="relative max-w-sm mx-auto">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search services (e.g. GST, ITR, VAT)..."
              className="w-full pl-10 pr-20 py-2.5 rounded-xl text-xs bg-slate-50 border border-slate-200 focus:bg-white focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none text-slate-900"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3 py-1.5 rounded-lg bg-amber-500 text-slate-950 font-bold text-[11px] hover:bg-amber-400 transition-colors"
            >
              Search
            </button>
          </form>

          {/* Quick links */}
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <Button variant="primary" href="/" icon={<Home className="w-4 h-4 text-slate-950" />} iconPosition="left">
              Homepage
            </Button>
            <Button variant="secondary" href="/services">
              All 105+ Services
            </Button>
          </div>

          <div className="pt-2 border-t border-slate-100 flex justify-center gap-6 text-xs font-semibold text-slate-500">
            <Link to="/india" className="hover:text-amber-700">🇮🇳 India Services</Link>
            <Link to="/uae" className="hover:text-amber-700">🇦🇪 UAE Services</Link>
            <Link to="/contact" className="hover:text-amber-700">Contact Support</Link>
          </div>
        </div>
      </div>
    </>
  );
};

export default NotFound;
