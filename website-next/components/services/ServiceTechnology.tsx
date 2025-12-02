'use client';

import React from 'react';
import { Container } from '@/components/ui/container';
import { useLanguage } from '@/components/features/language/LanguageContext';
import { Cpu, Zap, ShieldCheck } from 'lucide-react';

interface TechnologyItem {
  name: { vi: string; en: string };
  description: { vi: string; en: string };
  features?: string[];
}

interface ServiceTechnologyProps {
  technologies?: TechnologyItem[];
}

const DEFAULT_TECHNOLOGY: TechnologyItem[] = [
  {
    name: { vi: 'Công Nghệ Laser Toning', en: 'Laser Toning Technology' },
    description: { vi: 'Sử dụng bước sóng laser tiên tiến giúp trẻ hóa da, mờ thâm nám hiệu quả.', en: 'Uses advanced laser wavelengths to rejuvenate skin and effectively fade pigmentation.' },
    features: ['FDA Approved', 'Non-invasive', 'No downtime']
  },
  {
    name: { vi: 'Máy Phân Tích Da AI', en: 'AI Skin Analysis' },
    description: { vi: 'Phân tích chính xác tình trạng da để đưa ra phác đồ điều trị tối ưu.', en: 'Accurately analyzes skin condition to provide optimal treatment protocols.' },
    features: ['High Precision', 'Instant Results', 'Detailed Report']
  }
];

export function ServiceTechnology({ technologies }: ServiceTechnologyProps) {
  const { language } = useLanguage();

  const displayTechnologies = (technologies && technologies.length > 0) ? technologies : DEFAULT_TECHNOLOGY;

  return (
    <section id="serviceTechnology" className="py-20 bg-white">
      <Container>
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h2 className="font-playfair text-3xl font-bold text-spa-ink mb-4">
            {language === 'vi' ? 'Công Nghệ & Thiết Bị' : 'Technology & Equipment'}
          </h2>
          <p className="text-gray-600">
            {language === 'vi' 
              ? 'Công nghệ hiện đại được sử dụng trong liệu trình' 
              : 'Modern technology used in the treatment'}
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          {displayTechnologies.map((tech, index) => (
            <div key={index} className="bg-white border border-gray-100 rounded-xl p-8 shadow-sm mb-8 last:mb-0">
              <h3 className="font-playfair text-2xl font-bold text-spa-primary mb-4">
                {tech.name[language]}
              </h3>
              <p className="text-gray-600 font-futura mb-6 leading-relaxed">
                {tech.description[language]}
              </p>
              
              {tech.features && tech.features.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {tech.features.map((feature, idx) => (
                    <div key={idx} className="flex items-center gap-3 bg-spa-primary/5 p-4 rounded-lg">
                      <Zap className="w-5 h-5 text-spa-primary" />
                      <span className="text-sm font-medium text-spa-ink">{feature}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
