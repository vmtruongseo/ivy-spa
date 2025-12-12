import React from 'react';
import { Calendar, Search, Sparkles, Heart } from 'lucide-react';
import { cn } from '@/lib/utils';

type ProcessBlockProps = {
  heading: string;
  steps: {
    title: string;
    description: string;
    icon: 'calendar' | 'search' | 'sparkles' | 'heart';
  }[];
};

const ICON_MAP = {
  calendar: Calendar,
  search: Search,
  sparkles: Sparkles,
  heart: Heart,
};

export const ProcessBlock: React.FC<ProcessBlockProps> = (props) => {
  const { heading, steps } = props;

  if (!steps || !Array.isArray(steps)) {
    return null;
  }

  return (
    <section className="py-20 bg-white dark:bg-ivy-body-dark">
      <div className="container mx-auto px-6 max-w-[1200px]">
        <div className="text-center mb-16">
          <h2 className="font-playfair text-4xl md:text-5xl font-bold text-ivy-ink dark:text-white mb-4">
            {heading}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => {
            const Icon = ICON_MAP[step.icon] || Sparkles;
            return (
              <div key={index} className="relative flex flex-col items-center text-center">
                {/* Connector Line */}
                {index < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-8 left-1/2 w-full h-[2px] bg-gray-200 -z-10" />
                )}
                
                <div className="w-16 h-16 rounded-full bg-ivy-primary/10 flex items-center justify-center mb-6 text-ivy-primary">
                  <Icon className="w-8 h-8" />
                </div>
                
                <h3 className="font-playfair text-xl font-bold text-ivy-ink dark:text-white mb-3">
                  {step.title}
                </h3>
                
                <p className="font-futura text-gray-600 dark:text-gray-300">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
