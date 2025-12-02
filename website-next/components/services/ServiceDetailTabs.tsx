'use client';

import React, { useState, useEffect } from 'react';
import { Info, Camera, Star, ShieldCheck, HelpCircle, Zap, DollarSign } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/components/features/language/LanguageContext';

export function ServiceDetailTabs() {
  const { language } = useLanguage();
  const [activeTab, setActiveTab] = useState('serviceBenefits');
  const [isSticky, setIsSticky] = useState(false);

  const tabs = [
    { id: 'serviceBenefits', label: { vi: 'Chi Tiết', en: 'Details' }, icon: Info },
    { id: 'serviceProcess', label: { vi: 'Quy Trình', en: 'Process' }, icon: ShieldCheck },
    { id: 'serviceTechnology', label: { vi: 'Công Nghệ', en: 'Technology' }, icon: Zap },
    { id: 'beforeAfter', label: { vi: 'Kết Quả', en: 'Results' }, icon: Camera },
    { id: 'servicePricing', label: { vi: 'Bảng Giá', en: 'Pricing' }, icon: DollarSign },
    { id: 'serviceReviews', label: { vi: 'Đánh Giá', en: 'Reviews' }, icon: Star },
    { id: 'serviceFAQ', label: { vi: 'FAQ', en: 'FAQ' }, icon: HelpCircle },
  ];

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      const offset = 100; // Adjust for sticky header
      const bodyRect = document.body.getBoundingClientRect().top;
      const elementRect = element.getBoundingClientRect().top;
      const elementPosition = elementRect - bodyRect;
      const offsetPosition = elementPosition - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
      setActiveTab(id);
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      // Sticky check
      const heroSection = document.getElementById('serviceHero'); // Assuming hero has this ID
      if (heroSection) {
        const heroBottom = heroSection.getBoundingClientRect().bottom;
        setIsSticky(heroBottom < 0);
      } else {
        // Fallback if no hero ID
        setIsSticky(window.scrollY > 500);
      }

      // Active tab check
      const scrollPosition = window.scrollY + 150;

      for (const tab of tabs) {
        const element = document.getElementById(tab.id);
        if (element) {
          const { offsetTop, offsetHeight } = element;
          if (scrollPosition >= offsetTop && scrollPosition < offsetTop + offsetHeight) {
            setActiveTab(tab.id);
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className={cn(
      "w-full bg-white/95 backdrop-blur-sm z-40 border-b border-gray-100 transition-all duration-300",
      isSticky ? "sticky top-[70px] shadow-md" : "relative"
    )}>
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-start md:justify-center overflow-x-auto no-scrollbar py-4 gap-2 md:gap-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => scrollToSection(tab.id)}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-montserrat font-medium whitespace-nowrap transition-all",
                activeTab === tab.id
                  ? "bg-spa-primary/10 text-spa-primary"
                  : "text-gray-500 hover:text-spa-ink hover:bg-gray-50"
              )}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label[language]}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
