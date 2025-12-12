import React from 'react';
import { Brain, Heart, HandHeart } from 'lucide-react';

type Pillar = {
  title: string;
  description: string;
  icon: 'brain' | 'heart' | 'handHeart';
};

type AboutIntroBlockProps = {
  heading: string;
  subheading?: string;
  description?: string;
  pillars: Pillar[];
};

const iconMap = {
  brain: Brain,
  heart: Heart,
  handHeart: HandHeart,
};

export const AboutIntroBlock: React.FC<AboutIntroBlockProps> = ({ heading, subheading, description, pillars }) => {
  return (
    <section className="py-16 md:py-24 bg-white">
      <div className="container">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="font-playfair text-3xl md:text-4xl font-bold mb-4">{heading}</h2>
          {subheading && <h3 className="font-montserrat text-xl text-ivy-primary mb-6">{subheading}</h3>}
          {description && <p className="text-gray-600 leading-relaxed">{description}</p>}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {pillars?.map((pillar, index) => {
            const Icon = iconMap[pillar.icon] || Heart;
            return (
              <div key={index} className="text-center p-6 rounded-2xl bg-ivy-bg hover:shadow-lg transition-all duration-300">
                <div className="w-16 h-16 mx-auto mb-6 bg-white rounded-full flex items-center justify-center text-ivy-primary shadow-sm">
                  <Icon size={32} />
                </div>
                <h4 className="font-playfair text-xl font-bold mb-3">{pillar.title}</h4>
                <p className="text-gray-600 text-sm">{pillar.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
