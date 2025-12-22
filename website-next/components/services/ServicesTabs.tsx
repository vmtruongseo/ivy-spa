'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { LayoutGrid, Search, Banknote, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ServiceCategoriesGrid } from './ServiceCategoriesGrid';
import { ServiceSearchFilter } from './ServiceSearchFilter';
import { PricingTable } from './PricingTable';
import { PackageCard } from '@/components/packages/PackageCard';
import { Service, ServiceCategory } from '@/types/service';
import { Package } from '@/src/types/package-shim';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

type Tab = 'categories' | 'search' | 'pricing' | 'packages';

interface ServicesTabsProps {
  services?: Service[];
  categories?: ServiceCategory[];
  packages?: Package[];
  defaultTab?: Tab;
  defaultCategory?: string;
}

export function ServicesTabs({ services, categories, packages = [], defaultTab = 'categories', defaultCategory }: ServicesTabsProps) {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get('category');
  const tabParam = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState<Tab>(defaultTab);

  useEffect(() => {
    if (categoryParam) {
      setActiveTab('search');
    } else if (tabParam === 'packages') {
      setActiveTab('packages');
    }
  }, [categoryParam, tabParam]);

  return (
    <section className="py-12 bg-white" id="service-categories">
      <div className="container mx-auto px-4">
        {/* Desktop Tabs Navigation */}
        <div className="hidden md:flex sticky top-[80px] z-40 flex-wrap justify-center gap-2 mb-12 bg-white p-2 rounded-2xl shadow-[0_2px_12px_rgba(0,0,0,0.04)] max-w-4xl mx-auto transition-all duration-300">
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

          <button
            onClick={() => setActiveTab('packages')}
            className={cn(
              "services-tab relative flex-1 min-w-[180px] flex items-center justify-center gap-2.5 px-6 py-4 text-[15px] font-montserrat font-semibold rounded-xl overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
              activeTab === 'packages'
                ? "active bg-gradient-to-br from-ivy-primary to-[#088C88] text-white shadow-[0_4px_16px_rgba(10,186,181,0.25)] scale-[1.02]"
                : "bg-transparent text-ivy-ink/60 hover:bg-ivy-primary/5 hover:text-ivy-primary"
            )}
          >
            <Sparkles className={cn("w-5 h-5 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]", activeTab === 'packages' ? "scale-105" : "group-hover:scale-110")} />
            Gói Liệu Trình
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

        {/* Desktop Tab Panels */}
        <div className="hidden md:block min-h-[400px]">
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
                <ServiceSearchFilter services={services} categories={categories} initialCategory={categoryParam || defaultCategory || 'all'} />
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
            {activeTab === 'packages' && (
              <motion.div
                key="packages"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {packages.length > 0 ? (
                    packages.map((pkg) => (
                      <div key={pkg.id} className="h-full">
                        <PackageCard pkg={pkg as any} />
                      </div>
                    ))
                  ) : (
                    <div className="col-span-3 text-center py-20 text-gray-500">
                      Hiện chưa có gói liệu trình nào.
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Mobile Accordion View */}
        <div className="md:hidden">
          <Accordion type="single" collapsible defaultValue="categories" className="w-full space-y-4">
            <AccordionItem value="categories" className="border rounded-xl px-4 shadow-sm bg-white">
              <AccordionTrigger className="hover:no-underline py-4 font-montserrat font-semibold text-ivy-primary">
                <div className="flex items-center gap-3">
                  <LayoutGrid className="w-5 h-5" />
                  Danh Mục Dịch Vụ
                </div>
              </AccordionTrigger>
              <AccordionContent className="pt-4 pb-6">
                <ServiceCategoriesGrid categories={categories} />
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="search" className="border rounded-xl px-4 shadow-sm bg-white">
              <AccordionTrigger className="hover:no-underline py-4 font-montserrat font-semibold text-ivy-primary">
                <div className="flex items-center gap-3">
                  <Search className="w-5 h-5" />
                  Tìm Kiếm & Lọc
                </div>
              </AccordionTrigger>
              <AccordionContent className="pt-4 pb-6">
                <ServiceSearchFilter services={services} categories={categories} initialCategory={categoryParam || defaultCategory || 'all'} />
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="pricing" className="border rounded-xl px-4 shadow-sm bg-white">
              <AccordionTrigger className="hover:no-underline py-4 font-montserrat font-semibold text-ivy-primary">
                <div className="flex items-center gap-3">
                  <Banknote className="w-5 h-5" />
                  Bảng Giá
                </div>
              </AccordionTrigger>
              <AccordionContent className="pt-4 pb-6">
                <PricingTable services={services} categories={categories} />
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="packages" className="border rounded-xl px-4 shadow-sm bg-white">
              <AccordionTrigger className="hover:no-underline py-4 font-montserrat font-semibold text-ivy-primary">
                <div className="flex items-center gap-3">
                  <Sparkles className="w-5 h-5" />
                  Gói Liệu Trình
                </div>
              </AccordionTrigger>
              <AccordionContent className="pt-4 pb-6">
                <div className="grid grid-cols-1 gap-6">
                  {packages.length > 0 ? (
                    packages.map((pkg) => (
                      <div key={pkg.id} className="h-full">
                        <PackageCard pkg={pkg as any} />
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-10 text-gray-500">
                      Hiện chưa có gói liệu trình nào.
                    </div>
                  )}
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </div>
    </section>
  );
}
