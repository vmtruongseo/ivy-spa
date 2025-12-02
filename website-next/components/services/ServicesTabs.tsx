'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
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
        <div className="sticky top-[80px] z-40 flex flex-wrap justify-center gap-2 mb-12 bg-white p-2 rounded-2xl shadow-[0_2px_12px_rgba(0,0,0,0.04)] max-w-4xl mx-auto transition-all duration-300">
          <button
            onClick={() => setActiveTab('categories')}
            className={cn(
              "services-tab relative flex-1 min-w-[180px] flex items-center justify-center gap-2.5 px-6 py-4 text-[15px] font-montserrat font-semibold rounded-xl overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
              activeTab === 'categories'
                ? "active bg-gradient-to-br from-ivy-primary to-[#088C88] text-white shadow-[0_4px_16px_rgba(10,186,181,0.25)] scale-[1.02]"
                : "bg-transparent text-ivy-ink/60 hover:bg-ivy-primary/5 hover:text-ivy-primary"
            )}
          >
            <LayoutGrid className={cn("w-5 h-5 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]", activeTab === 'categories' ? "scale-105" : "group-hover:scale-110")} />
            Danh Mục Dịch Vụ
          </button>
          
          <button
            onClick={() => setActiveTab('search')}
            className={cn(
              "services-tab relative flex-1 min-w-[180px] flex items-center justify-center gap-2.5 px-6 py-4 text-[15px] font-montserrat font-semibold rounded-xl overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
              activeTab === 'search'
                ? "active bg-gradient-to-br from-ivy-primary to-[#088C88] text-white shadow-[0_4px_16px_rgba(10,186,181,0.25)] scale-[1.02]"
                : "bg-transparent text-ivy-ink/60 hover:bg-ivy-primary/5 hover:text-ivy-primary"
            )}
          >
            <Search className={cn("w-5 h-5 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]", activeTab === 'search' ? "scale-105" : "group-hover:scale-110")} />
            Tìm Kiếm & Lọc
          </button>
          
          <button
            onClick={() => setActiveTab('pricing')}
            className={cn(
              "services-tab relative flex-1 min-w-[180px] flex items-center justify-center gap-2.5 px-6 py-4 text-[15px] font-montserrat font-semibold rounded-xl overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
              activeTab === 'pricing'
                ? "active bg-gradient-to-br from-ivy-primary to-[#088C88] text-white shadow-[0_4px_16px_rgba(10,186,181,0.25)] scale-[1.02]"
                : "bg-transparent text-ivy-ink/60 hover:bg-ivy-primary/5 hover:text-ivy-primary"
            )}
          >
            <Banknote className={cn("w-5 h-5 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]", activeTab === 'pricing' ? "scale-105" : "group-hover:scale-110")} />
            Bảng Giá
          </button>
        </div>

        <style jsx>{`
          .services-tab::after {
            content: '';
            position: absolute;
            bottom: 0;
            left: 50%;
            transform: translateX(-50%) scaleX(0);
            width: 60%;
            height: 3px;
            background: rgba(255, 255, 255, 0.3);
            border-radius: 3px 3px 0 0;
            transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
          }

          .services-tab.active::after {
            transform: translateX(-50%) scaleX(1);
          }
        `}</style>

        {/* Tab Panels */}
        <div className="min-h-[400px]">
          <AnimatePresence mode="wait">
            {activeTab === 'categories' && (
              <motion.div
                key="categories"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              >
                <ServiceCategoriesGrid categories={categories} />
              </motion.div>
            )}
            {activeTab === 'search' && (
              <motion.div
                key="search"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              >
                <ServiceSearchFilter services={services} categories={categories} initialCategory={categoryParam || 'all'} />
              </motion.div>
            )}
            {activeTab === 'pricing' && (
              <motion.div
                key="pricing"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              >
                <PricingTable services={services} categories={categories} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
