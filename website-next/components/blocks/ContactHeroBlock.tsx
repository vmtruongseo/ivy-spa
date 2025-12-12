'use client';

import React from 'react';
import { Phone, Mail } from 'lucide-react';
import { useLanguage } from '@/components/features/language/LanguageContext';

export const ContactHeroBlock = ({ block }: { block: any }) => {
  const { language } = useLanguage();
  const { heading, subheading, hotline, email } = block;

  const getLocalizedContent = (content: any) => {
    if (typeof content === 'string') return content;
    if (content && typeof content === 'object' && language in content) {
      return content[language];
    }
    return content?.en || content?.vi || '';
  };

  return (
    <section className="relative py-20 md:py-24 lg:py-32 px-6 md:px-8 bg-gradient-to-b from-ivy-primary/5 to-transparent overflow-hidden">
      <div className="container mx-auto relative z-10 text-center">
        <span className="inline-flex items-center gap-2 px-5 py-2 bg-ivy-primary/10 text-ivy-primary font-montserrat text-xs sm:text-sm font-semibold uppercase tracking-widest rounded-full mb-6 border border-ivy-primary/20">
          {language === 'vi' ? 'LIÊN HỆ' : 'CONTACT'}
        </span>
        
        <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-playfair font-bold text-ivy-ink mb-6 leading-tight max-w-4xl mx-auto">
          {getLocalizedContent(heading)}
        </h1>
        
        <p className="max-w-2xl mx-auto text-sm sm:text-base md:text-lg text-gray-600 mb-12 sm:mb-16 px-4 leading-relaxed font-futura">
          {getLocalizedContent(subheading)}
        </p>

        {/* Quick Contacts */}
        <div className="max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-7 lg:gap-8 mb-10 sm:mb-14 justify-center">
          {/* Hotline */}
          <a href={`tel:${hotline}`} className="group p-6 bg-white rounded-2xl shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-gray-100 flex items-center gap-4 text-left">
            <div className="w-12 h-12 flex items-center justify-center bg-gradient-to-br from-ivy-primary to-[#088C88] rounded-xl text-white shadow-lg shadow-ivy-primary/20 group-hover:scale-110 transition-transform duration-300">
              <Phone className="w-6 h-6" />
            </div>
            <div>
              <div className="font-montserrat text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Hotline</div>
              <div className="font-montserrat text-base font-bold text-ivy-ink group-hover:text-ivy-primary transition-colors">{hotline}</div>
            </div>
          </a>

          {/* Email */}
          <a href={`mailto:${email}`} className="group p-6 bg-white rounded-2xl shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-gray-100 flex items-center gap-4 text-left">
            <div className="w-12 h-12 flex items-center justify-center bg-gradient-to-br from-ivy-primary to-[#088C88] rounded-xl text-white shadow-lg shadow-ivy-primary/20 group-hover:scale-110 transition-transform duration-300">
              <Mail className="w-6 h-6" />
            </div>
            <div>
              <div className="font-montserrat text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Email</div>
              <div className="font-montserrat text-base font-bold text-ivy-ink group-hover:text-ivy-primary transition-colors truncate max-w-[180px]">{email}</div>
            </div>
          </a>
        </div>
      </div>
    </section>
  );
};
