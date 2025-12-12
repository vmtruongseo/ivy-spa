'use client';

import React from 'react';
import { Brain, Heart, HandHeart } from 'lucide-react';
import { useLanguage } from '@/components/features/language/LanguageContext';

const iconMap = {
  brain: Brain,
  heart: Heart,
  handHeart: HandHeart,
};

export const AboutIntroBlock = ({ block }: { block: any }) => {
  const { language } = useLanguage();
  const { heading, subheading, description, pillars } = block;

  const getLocalizedContent = (content: any) => {
    if (typeof content === 'string') return content;
    if (content && typeof content === 'object' && language in content) {
      return content[language];
    }
    return content?.en || content?.vi || '';
  };

  const displayHeading = getLocalizedContent(heading);
  const displaySubheading = getLocalizedContent(subheading);
  const displayDescription = getLocalizedContent(description);

  return (
    <section className="pt-20 bg-ivy-body dark:bg-ivy-body-dark">
      <div className="container mx-auto px-6 max-w-[1280px]">
        <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-12 lg:gap-20 items-center mb-16">
          {/* Content */}
          <div>
            <span className="inline-block px-5 py-2 bg-[rgba(10,186,181,0.1)] text-ivy-primary font-montserrat text-sm font-semibold uppercase tracking-widest rounded-full mb-6">
              {language === 'vi' ? 'Về Chúng Tôi' : 'About Us'}
            </span>
            <h1 className="font-playfair text-5xl md:text-[56px] font-bold text-ivy-ink dark:text-ivy-ink-dark leading-[1.1] mb-8">
              {displayHeading}
              <span className="block font-montserrat font-semibold text-ivy-primary text-2xl md:text-[28px] mt-3 tracking-wide">
                {displaySubheading}
              </span>
            </h1>

            <div className="font-futura text-[17px] leading-[1.8] text-gray-700 dark:text-gray-300 mb-12 space-y-5">
              <p className="text-xl font-medium text-ivy-ink dark:text-ivy-ink-dark leading-[1.7]">
                {displayDescription}
              </p>
            </div>

            {/* Pillars */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {pillars?.map((pillar: any, index: number) => {
                const Icon = iconMap[pillar.icon as keyof typeof iconMap] || Heart;
                return (
                  <div key={index} className="group">
                    <div className="w-12 h-12 rounded-full bg-white border border-gray-100 shadow-sm flex items-center justify-center mb-4 group-hover:scale-110 group-hover:shadow-md transition-all duration-300">
                      <Icon className="w-6 h-6 text-ivy-primary" />
                    </div>
                    <h3 className="font-playfair text-lg font-bold text-ivy-ink mb-2">
                      {getLocalizedContent(pillar.title)}
                    </h3>
                    <p className="text-sm text-gray-600 leading-relaxed">
                      {getLocalizedContent(pillar.description)}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
          
          {/* Image/Visuals - Keeping it simple or using the original image if available */}
           <div className="relative">
              <div className="aspect-[4/5] rounded-2xl overflow-hidden shadow-2xl">
                 {/* Placeholder or specific image if added to block later */}
                 <div className="w-full h-full bg-gray-100 flex items-center justify-center text-gray-400">
                    Image Area
                 </div>
              </div>
           </div>
        </div>
      </div>
    </section>
  );
};
