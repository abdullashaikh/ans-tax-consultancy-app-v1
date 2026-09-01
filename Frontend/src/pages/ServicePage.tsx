import React from 'react';
import { useParams } from 'react-router-dom';
import { ServiceDetailPage } from './ServiceDetailPage';

/**
 * Legacy wrapper for /services/:slug
 * Defaults to INDIA region resolution or dynamically infers region
 */
export const ServicePage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  return <ServiceDetailPage region="INDIA" />;
};

export default ServicePage;
