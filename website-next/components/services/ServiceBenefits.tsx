"use client";

import React from 'react';
import { Check, Star, Shield, Heart, LucideIcon } from 'lucide-react';
import { useLanguage } from '@/components/features/language/LanguageContext';
import { Container } from '@/components/ui/container';
import { cn } from '@/lib/utils';

interface Benefit {
  icon: string;
  title: { vi: string; en: string };
  description: { vi: string; en: string };
}

interface ServiceBenefitsProps {
  benefits?: Benefit[];
}

// Map icon strings to Lucide components
const ICON_MAP: Record<string, LucideIcon> = {
  check: Check,
  star: Star,
  shield: Shield,
  heart: Heart,
};

export function ServiceBenefits({ benefits }: ServiceBenefitsProps) {
  const { language } = useLanguage();

  if (!benefits || benefits.length === 0) return null;

  return (
    <section className="py-20 bg-spa-bg-alt" id="serviceBenefits">
      <Container>
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-spa-primary font-bold tracking-widest uppercase text-sm mb-3 block">
            {language === 'vi' ? 'HIỆU QUẢ VƯỢT TRỘI' : 'OUTSTANDING BENEFITS'}
          </span>
          <h2 className="font-playfair text-3xl md:text-4xl font-bold text-spa-ink mb-6">
            {language === 'vi' ? 'Tại Sao Chọn Dịch Vụ Này?' : 'Why Choose This Service?'}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {benefits.map((benefit, index) => {
            // Default to Star if icon not found or empty
            const IconComponent = ICON_MAP[benefit.icon] || Star;
            
            return (
              <div 
                key={index} 
                className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-all duration-300 group"
              >
                <div className="w-12 h-12 rounded-full bg-spa-primary/10 flex items-center justify-center mb-6 group-hover:bg-spa-primary group-hover:text-white transition-colors duration-300 text-spa-primary">
                  <IconComponent className="w-6 h-6" />
                </div>
                
                <h3 className="font-playfair text-xl font-bold text-spa-ink mb-3 group-hover:text-spa-primary transition-colors">
                  {benefit.title[language]}
                </h3>
                
                <p className="text-gray-600 leading-relaxed text-sm">
                  {benefit.description[language]}
                </p>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
