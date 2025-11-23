'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { MegaMenu as MegaMenuType, StandardMenuColumn, FeaturedMenuColumn } from '@/types/menu';
import { Icon } from '@/components/ui/Icon';
import { useLanguage } from '@/components/features/language/LanguageContext';

interface MegaMenuProps {
  data: MegaMenuType;
  isVisible: boolean;
}

export function MegaMenu({ data, isVisible }: MegaMenuProps) {
  const { language } = useLanguage();
  // Calculate grid columns based on data length, max 4
  const gridCols = Math.min(data.columns.length, 4);
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 10, display: 'none' }}
      animate={isVisible ? { opacity: 1, y: 0, display: 'block' } : { opacity: 0, y: 10, transitionEnd: { display: 'none' } }}
      transition={{ duration: 0.2 }}
      className="w-full bg-white/95 backdrop-blur-md border-t border-gray-100 shadow-lg z-50 absolute left-0 top-full"
    >
      <div className="container mx-auto py-8 px-8">
        <div className={`grid grid-cols-1 md:grid-cols-${gridCols} gap-8`}>
          {data.columns.map((column, idx) => {
            if (column.type === 'featured') {
              return <FeaturedColumn key={idx} column={column as FeaturedMenuColumn} language={language} />;
            }
            return <StandardColumn key={idx} column={column as StandardMenuColumn} language={language} />;
          })}
        </div>
      </div>
    </motion.div>
  );
}

function StandardColumn({ column, language }: { column: StandardMenuColumn, language: 'vi' | 'en' }) {
  return (
    <div className="space-y-6">
      {/* Main Section */}
      <div className="space-y-4">
        <h3 className="font-playfair font-bold text-lg text-ivy-text-primary border-b border-gray-100 pb-2">
          {column.title[language]}
        </h3>
        <ul className="space-y-3">
          {column.items.map((item, itemIdx) => (
            <li key={itemIdx} className="space-y-2">
              <Link 
                href={item.href}
                className="group flex items-center gap-3 text-ivy-text-secondary hover:text-ivy-primary transition-colors"
              >
                {item.icon && (
                  <span className="p-1.5 rounded-full bg-gray-50 group-hover:bg-ivy-primary/10 transition-colors">
                    <Icon name={item.icon} className="w-4 h-4 text-ivy-primary" />
                  </span>
                )}
                <span className="font-futura text-sm font-medium">
                  {item.label[language]}
                </span>
              </Link>
              {item.subSections && (
                <ul className="pl-10 space-y-2 border-l border-gray-100 ml-3">
                  {item.subSections.map((sub, subIdx) => (
                    <li key={subIdx}>
                      <Link 
                        href={sub.href}
                        className="block text-sm text-gray-500 hover:text-ivy-primary transition-colors font-futura"
                      >
                        {sub.label[language]}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </div>

      {/* Sub Sections */}
      {column.subSections && column.subSections.map((section, idx) => (
        <div key={idx} className="space-y-4">
          <h3 className="font-playfair font-bold text-lg text-ivy-text-primary border-b border-gray-100 pb-2">
            {section.title[language]}
          </h3>
          <ul className="space-y-3">
            {section.items.map((item, itemIdx) => (
              <li key={itemIdx} className="space-y-2">
                <Link 
                  href={item.href}
                  className="group flex items-center gap-3 text-ivy-text-secondary hover:text-ivy-primary transition-colors"
                >
                  {item.icon && (
                    <span className="p-1.5 rounded-full bg-gray-50 group-hover:bg-ivy-primary/10 transition-colors">
                      <Icon name={item.icon} className="w-4 h-4 text-ivy-primary" />
                    </span>
                  )}
                  <span className="font-futura text-sm font-medium">
                    {item.label[language]}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

function FeaturedColumn({ column, language }: { column: FeaturedMenuColumn, language: 'vi' | 'en' }) {
  return (
    <div className="space-y-6">
      {column.items.map((item, idx) => (
        <div key={idx} className="relative group overflow-hidden rounded-lg shadow-md h-full min-h-[200px]">
          <div className="relative h-full w-full min-h-[200px]">
            <Image
              src={item.image}
              alt={item.title[language]}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
          </div>
          <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
            <h4 className="font-playfair font-bold text-lg mb-1">{item.title[language]}</h4>
            <p className="text-xs text-white/90 font-futura mb-3 line-clamp-2">{item.description[language]}</p>
            <Link 
              href={item.href}
              className="inline-block px-4 py-1.5 bg-white/20 backdrop-blur-sm border border-white/40 rounded text-xs font-medium hover:bg-white hover:text-ivy-primary transition-all"
            >
              {item.ctaLabel.vi}
            </Link>
          </div>
        </div>
      ))}
    </div>
  );
}
