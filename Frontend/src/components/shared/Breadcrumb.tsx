import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

export interface BreadcrumbItem {
  label: string;
  path?: string;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
  className?: string;
}

export const Breadcrumb: React.FC<BreadcrumbProps> = ({ items, className = '' }) => {
  return (
    <nav aria-label="Breadcrumb" className={`flex items-center text-xs text-slate-500 font-medium overflow-x-auto py-2 ${className}`}>
      <ol className="flex items-center space-x-1.5 sm:space-x-2">
        <li className="flex items-center">
          <Link
            to="/"
            className="flex items-center text-slate-600 hover:text-amber-700 transition-colors focus:outline-none focus-visible:underline"
            title="ANS Tax Consultancy Home"
          >
            <Home className="w-3.5 h-3.5 mr-1" />
            <span>Home</span>
          </Link>
        </li>

        {items.map((item, index) => {
          const isLast = index === items.length - 1;

          return (
            <li key={index} className="flex items-center">
              <ChevronRight className="w-3 h-3 text-slate-400 mx-1 shrink-0" aria-hidden="true" />
              {item.path && !isLast ? (
                <Link
                  to={item.path}
                  className="text-slate-600 hover:text-amber-700 transition-colors whitespace-nowrap focus:outline-none focus-visible:underline"
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  className="text-slate-900 font-bold whitespace-nowrap truncate max-w-[200px] sm:max-w-none"
                  aria-current={isLast ? 'page' : undefined}
                >
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};
