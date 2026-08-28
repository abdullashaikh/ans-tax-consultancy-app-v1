import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ServiceDetail } from '../components/services/ServiceDetail';
import { SEO } from '../components/shared/SEO';
import servicesData from '../data/services.json';
import { ServiceItem } from '../types';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import { Button } from '../components/shared/Button';
import { catalogueApi } from '../api/catalogue.api';

export const ServicePage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();

  const baseService = (servicesData as ServiceItem[]).find(
    (s) => s.slug === slug
  );

  const [service, setService] = useState<ServiceItem | undefined>(baseService);

  useEffect(() => {
    if (!slug) return;
    let isMounted = true;

    catalogueApi.getServiceBySlug(slug).then((dynamic) => {
      if (!isMounted || !dynamic) return;

      setService((prev) => {
        if (!prev) return prev;
        const dynamicPrice = dynamic.discount_price
          ? `₹ ${Number(dynamic.discount_price).toLocaleString('en-IN')}`
          : dynamic.base_price
            ? `₹ ${Number(dynamic.base_price).toLocaleString('en-IN')}`
            : prev.priceStarting;

        return {
          ...prev,
          title: dynamic.name || prev.title,
          shortDescription: dynamic.short_description || prev.shortDescription,
          overview: dynamic.description || prev.overview,
          priceStarting: dynamicPrice,
        };
      });
    }).catch(() => {
      // Retain fallback
    });

    return () => {
      isMounted = false;
    };
  }, [slug]);

  if (!service) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4 py-20 text-center">
        <SEO
          title="Service Not Found | ANS Tax Consultancy"
          description="The requested service page on ANS Tax Consultancy could not be found."
          canonicalPath="/services"
        />
        <div className="max-w-md mx-auto space-y-6">
          <div className="w-16 h-16 rounded-full bg-amber-500/15 text-amber-400 flex items-center justify-center mx-auto border border-amber-500/30">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-white">Service Line Not Found</h2>
          <p className="text-sm text-slate-400">
            The requested practice area does not exist or has been moved.
          </p>
          <Button variant="primary" href="/#services" icon={<ArrowLeft className="w-4 h-4" />} iconPosition="left">
            Back to All Services
          </Button>
        </div>
      </div>
    );
  }

  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    'name': `${service.title} - ANS Tax Consultancy`,
    'description': service.overview,
    'provider': {
      '@type': 'AccountingService',
      'name': 'ANS Tax Consultancy',
      'url': 'https://anstaxconsultancy.com/'
    },
    'serviceType': service.title,
    'areaServed': ['India', 'Dubai', 'United Arab Emirates'],
    'url': `https://anstaxconsultancy.com/services/${service.slug}`
  };

  return (
    <>
      <SEO
        title={`${service.title} Services | ANS Tax Consultancy`}
        description={`${service.shortDescription} Professional advisory, compliance, and execution by ANS Tax Consultancy across India and Dubai.`}
        keywords={`${service.title}, ANS Tax Consultancy, ${service.offerings.map(o => o.title).join(', ')}, Tax Services India, Dubai Advisory, Business Consultancy`}
        canonicalPath={`/services/${service.slug}`}
        schema={serviceSchema}
      />
      <ServiceDetail service={service} />
    </>
  );
};
