import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export function PreFooterCTA() {
  return (
    <section className="py-20 bg-ivy-primary text-white text-center">
      <div className="container mx-auto px-4">
        <h2 className="font-playfair text-3xl md:text-4xl font-bold mb-6">
          Sẵn Sàng Cho Vẻ Đẹp Hoàn Mỹ?
        </h2>
        <p className="font-futura text-lg mb-8 max-w-2xl mx-auto opacity-90">
          Đặt lịch ngay hôm nay để trải nghiệm dịch vụ đẳng cấp tại IVY Beauty & Spa.
        </p>
        <Link 
          href="/booking" 
          className="inline-flex items-center bg-white text-ivy-primary px-8 py-3 rounded-full font-montserrat font-bold hover:bg-ivy-gold hover:text-white transition-all duration-300"
        >
          Đặt Lịch Ngay
          <ArrowRight className="ml-2 w-5 h-5" />
        </Link>
      </div>
    </section>
  );
}
