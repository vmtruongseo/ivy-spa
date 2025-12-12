'use client';

import React from 'react';
import { Store, TrendingUp, Trophy, Zap } from 'lucide-react';
import { useLanguage } from '@/components/features/language/LanguageContext';

const iconMap = {
  store: Store,
  trendingUp: TrendingUp,
  trophy: Trophy,
  zap: Zap,
};

export const TimelineBlock = ({ block }: { block: any }) => {
  const { language } = useLanguage();
  const { items } = block;

  const getLocalizedContent = (content: any) => {
    if (typeof content === 'string') return content;
    if (content && typeof content === 'object' && language in content) {
      return content[language];
    }
    return content?.en || content?.vi || '';
  };

  return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="font-playfair text-4xl font-bold text-center mb-16">
            {language === 'vi' ? 'Câu Chuyện Thương Hiệu' : 'Our Story'}
          </h2>
          
          <div className="space-y-12">
            {items?.map((item: any, index: number) => {
              const Icon = iconMap[item.icon as keyof typeof iconMap] || Store;
              return (
                <div key={index} className="flex gap-6 md:gap-10">
                  <div className="flex-shrink-0 w-16 h-16 rounded-full bg-ivy-primary/10 flex items-center justify-center text-ivy-primary">
                    <Icon className="w-8 h-8" />
                  </div>
                  <div>
                    <div className="flex items-center gap-4 mb-2">
                      <span className="text-2xl font-bold text-ivy-primary font-montserrat">
                        {item.year}
                      </span>
                      <h3 className="text-xl font-bold text-ivy-ink font-playfair">
                        {getLocalizedContent(item.title)}
                      </h3>
                    </div>
                    <p className="text-gray-600 mb-4 leading-relaxed">
                      {getLocalizedContent(item.description)}
                    </p>
                    {item.highlights && (
                      <ul className="space-y-2">
                        {item.highlights.map((highlight: any, hIndex: number) => (
                          <li key={hIndex} className="flex items-center gap-2 text-sm text-gray-500">
                            <span className="w-1.5 h-1.5 rounded-full bg-ivy-primary" />
                            {getLocalizedContent(highlight.text)}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
