'use client';

import React from 'react';
import { useLanguage } from '@/components/features/language/LanguageContext';
import { Container } from '@/components/ui/container';

export function ProductsHero() {
  const { language } = useLanguage();

  return (
    <section className="relative bg-spa-highlight/30 py-20 md:py-28 overflow-hidden">
      {/* Background Elements */}
      <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-spa-primary/5 to-transparent pointer-events-none" />
      <div className="absolute -bottom-20 -left-20 w-96 h-96 bg-spa-gold/5 rounded-full blur-3xl pointer-events-none" />

      <Container>
        <div className="relative z-10 max-w-3xl mx-auto text-center">
          <span className="inline-block px-4 py-1.5 bg-white border border-spa-primary/20 rounded-full text-spa-primary text-xs font-bold uppercase tracking-widest mb-6 shadow-sm">
            {language === 'vi' ? 'Cửa Hàng Trực Tuyến' : 'Online Store'}
          </span>
          
          <h1 className="font-playfair text-4xl md:text-5xl lg:text-6xl font-bold text-spa-ink mb-6 leading-tight">
            {language === 'vi' ? (
              <>Chăm Sóc Vẻ Đẹp <span className="text-spa-primary">Tại Nhà</span></>
            ) : (
              <>Beauty Care <span className="text-spa-primary">At Home</span></>
            )}
          </h1>
          
          <p className="font-futura text-lg text-gray-600 leading-relaxed max-w-2xl mx-auto">
            {language === 'vi' 
              ? 'Khám phá bộ sưu tập mỹ phẩm và sản phẩm chăm sóc da cao cấp được các chuyên gia IVY Beauty & Spa tin dùng và khuyên dùng.'
              : 'Discover our collection of premium cosmetics and skincare products trusted and recommended by IVY Beauty & Spa experts.'}
          </p>
        </div>
      </Container>
    </section>
  );
}
