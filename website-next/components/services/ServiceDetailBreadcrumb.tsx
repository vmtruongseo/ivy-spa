'use client';

import React from 'react';
import Link from 'next/link';
import { ChevronRight, Home } from 'lucide-react';
import { Container } from '@/components/ui/container';

interface ServiceDetailBreadcrumbProps {
  categoryName: string;
  categorySlug?: string;
  serviceName: string;
}

export function ServiceDetailBreadcrumb({ categoryName, categorySlug, serviceName }: ServiceDetailBreadcrumbProps) {
  return (
    <div className="bg-ivy-body-bg border-b border-gray-100">
      <Container>
        <nav className="flex items-center text-sm text-ivy-ink/60 py-4 font-futura" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-ivy-primary transition-colors flex items-center">
            <Home className="w-4 h-4" />
          </Link>
          <ChevronRight className="w-4 h-4 mx-2" />
          <Link href="/services" className="hover:text-ivy-primary transition-colors">
            Dịch Vụ
          </Link>
          <ChevronRight className="w-4 h-4 mx-2" />
          {categorySlug ? (
            <Link href={`/services/category/${categorySlug}`} className="hover:text-ivy-primary transition-colors">
              {categoryName}
            </Link>
          ) : (
            <span className="hover:text-ivy-primary transition-colors cursor-default">
              {categoryName}
            </span>
          )}
          <ChevronRight className="w-4 h-4 mx-2" />
          <span className="text-ivy-primary font-medium truncate max-w-[200px] sm:max-w-none">
            {serviceName}
          </span>
        </nav>
      </Container>
    </div>
  );
}

