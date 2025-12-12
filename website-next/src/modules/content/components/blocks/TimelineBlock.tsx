import React from 'react';
import { Store, TrendingUp, Trophy, Zap } from 'lucide-react';

type TimelineItem = {
  year: string;
  title: string;
  description?: string;
  icon: 'store' | 'trendingUp' | 'trophy' | 'zap';
  highlights?: { text: string }[];
};

type TimelineBlockProps = {
  items: TimelineItem[];
};

const iconMap = {
  store: Store,
  trendingUp: TrendingUp,
  trophy: Trophy,
  zap: Zap,
};

export const TimelineBlock: React.FC<TimelineBlockProps> = ({ items }) => {
  return (
    <section className="py-16 md:py-24 bg-ivy-bg overflow-hidden">
      <div className="container">
        <div className="relative">
          {/* Vertical Line */}
          <div className="absolute left-1/2 transform -translate-x-1/2 h-full w-0.5 bg-ivy-primary/20 hidden md:block" />

          <div className="space-y-12">
            {items?.map((item, index) => {
              const Icon = iconMap[item.icon] || Store;
              const isEven = index % 2 === 0;

              return (
                <div key={index} className={`relative flex flex-col md:flex-row items-center ${isEven ? 'md:flex-row-reverse' : ''}`}>
                  {/* Content */}
                  <div className="w-full md:w-1/2 px-4 md:px-12 mb-8 md:mb-0">
                    <div className={`bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 ${isEven ? 'text-left md:text-right' : 'text-left'}`}>
                      <span className="inline-block px-3 py-1 bg-ivy-primary/10 text-ivy-primary rounded-full text-sm font-bold mb-3">
                        {item.year}
                      </span>
                      <h3 className="font-playfair text-2xl font-bold mb-2">{item.title}</h3>
                      {item.description && <p className="text-gray-600 mb-4">{item.description}</p>}
                      {item.highlights && item.highlights.length > 0 && (
                        <ul className={`space-y-1 text-sm text-gray-500 ${isEven ? 'md:items-end' : ''} flex flex-col`}>
                          {item.highlights.map((h, i) => (
                            <li key={i}>• {h.text}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>

                  {/* Icon Marker */}
                  <div className="absolute left-1/2 transform -translate-x-1/2 w-12 h-12 bg-white border-4 border-ivy-primary rounded-full flex items-center justify-center z-10 hidden md:flex">
                    <Icon size={20} className="text-ivy-primary" />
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
