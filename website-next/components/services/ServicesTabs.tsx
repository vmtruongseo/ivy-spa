'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { LayoutGrid, Search, Banknote } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ServiceCategoriesGrid } from './ServiceCategoriesGrid';
import { ServiceSearchFilter } from './ServiceSearchFilter';
import { PricingTable } from './PricingTable';
import { Service, ServiceCategory } from '@/types/service';

type Tab = 'categories' | 'search' | 'pricing';

interface ServicesTabsProps {
  services?: Service[];
  categories?: ServiceCategory[];
}

export function ServicesTabs({ services, categories }: ServicesTabsProps) {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get('category');
  const [activeTab, setActiveTab] = useState<Tab>('categories');

  useEffect(() => {
    if (categoryParam) {
      setActiveTab('search');
    }
  }, [categoryParam]);

  return (
    <section className="py-12 bg-white" id="service-categories">
      <div className="container mx-auto px-4">
        {/* Tabs Navigation */}
        <div className="flex flex-wrap justify-center gap-4 mb-12 border-b border-gray-100 pb-4">
          <button
            onClick={() => setActiveTab('categories')}
            className={cn(
              "flex items-center gap-2 px-6 py-3 text-sm font-montserrat font-medium tracking-wide transition-all duration-300 border-b-2",
              activeTab === 'categories'
                ? "border-spa-primary text-spa-primary bg-spa-primary/5"
                : "border-transparent text-gray-500 hover:text-spa-ink hover:bg-gray-50"
            )}
          >
            <LayoutGrid className="w-4 h-4" />
            Danh Mục Dịch Vụ
          </button>
          
          <button
            onClick={() => setActiveTab('search')}
            className={cn(
              "flex items-center gap-2 px-6 py-3 text-sm font-montserrat font-medium tracking-wide transition-all duration-300 border-b-2",
              activeTab === 'search'
                ? "border-spa-primary text-spa-primary bg-spa-primary/5"
                : "border-transparent text-gray-500 hover:text-spa-ink hover:bg-gray-50"
            )}
          >
            <Search className="w-4 h-4" />
            Tìm Kiếm & Lọc
          </button>
          
          <button
            onClick={() => setActiveTab('pricing')}
            className={cn(
              "flex items-center gap-2 px-6 py-3 text-sm font-montserrat font-medium tracking-wide transition-all duration-300 border-b-2",
              activeTab === 'pricing'
                ? "border-spa-primary text-spa-primary bg-spa-primary/5"
                : "border-transparent text-gray-500 hover:text-spa-ink hover:bg-gray-50"
            )}
          >
            <Banknote className="w-4 h-4" />
            Bảng Giá
          </button>
        </div>

        {/* Tab Panels */}
        <div className="min-h-[400px]">
          {activeTab === 'categories' && <ServiceCategoriesGrid categories={categories} />}
          {activeTab === 'search' && <ServiceSearchFilter services={services} categories={categories} initialCategory={categoryParam || 'all'} />}
          {activeTab === 'pricing' && <PricingTable />}
        </div>
      </div>
    </section>
  );
}
