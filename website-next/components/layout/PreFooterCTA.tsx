'use client';

import { useBooking } from '@/components/features/booking/BookingContext';
import { useLanguage } from '@/components/features/language/LanguageContext';
import { 
  Verified, 
  Sparkles, 
  Award, 
  CalendarCheck, 
  Phone, 
  Users, 
  Star, 
  ClipboardCheck 
} from 'lucide-react';
import { cn } from '@/lib/utils';

export function PreFooterCTA() {
  const { openBooking } = useBooking();
  const { language } = useLanguage();

  return (
    <section className="relative py-20 overflow-hidden bg-gradient-to-br from-ivy-primary/5 to-ivy-gold/5 dark:from-ivy-primary/10 dark:to-ivy-gold/10">
      {/* Background Pattern */}
      <div className="absolute inset-0 w-full h-full pointer-events-none opacity-50" 
        style={{
          backgroundImage: `
            radial-gradient(circle at 20% 30%, rgba(10, 186, 181, 0.08) 0%, transparent 50%),
            radial-gradient(circle at 80% 70%, rgba(191, 152, 80, 0.08) 0%, transparent 50%)
          `
        }}
      />

      <div className="container mx-auto px-6 max-w-[1280px] relative z-10">
        {/* Headline */}
        <div className="text-center mb-12">
          <h2 className="font-playfair text-3xl md:text-4xl lg:text-5xl font-bold text-ivy-text-primary dark:text-white mb-4 leading-tight">
            {language === 'vi' ? (
              <>Trải Nghiệm Dịch Vụ Đẳng Cấp<br />Tại IVY Beauty & Spa</>
            ) : (
              <>Experience World-Class Service<br />At IVY Beauty & Spa</>
            )}
          </h2>
          <p className="font-futura text-lg text-ivy-text-secondary/70 dark:text-white/70 max-w-2xl mx-auto">
            {language === 'vi' 
              ? 'Đặt lịch hôm nay để nhận tư vấn miễn phí từ chuyên gia và ưu đãi hấp dẫn'
              : 'Book today for a free consultation with experts and attractive offers'}
          </p>
        </div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {/* Card 1 */}
          <div className="bg-white dark:bg-white/5 border border-ivy-text-primary/10 dark:border-white/10 rounded-2xl p-8 text-center transition-all duration-300 hover:-translate-y-2 hover:shadow-xl hover:border-ivy-primary group">
            <div className="w-16 h-16 mx-auto mb-5 rounded-full bg-ivy-primary/10 dark:bg-ivy-primary/20 flex items-center justify-center transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6">
              <Verified className="w-9 h-9 text-ivy-primary" />
            </div>
            <h3 className="font-montserrat text-xl font-semibold text-ivy-text-primary dark:text-white mb-3">
              {language === 'vi' ? 'Chuẩn Y Khoa' : 'Medical Standard'}
            </h3>
            <p className="font-futura text-ivy-text-secondary/70 dark:text-white/70 leading-relaxed">
              {language === 'vi' 
                ? 'Đội ngũ chuyên gia giàu kinh nghiệm, quy trình đạt chuẩn y tế quốc tế'
                : 'Experienced team of experts, international medical standard procedures'}
            </p>
          </div>

          {/* Card 2 (Primary) */}
          <div className="bg-gradient-to-br from-ivy-primary to-[#089d99] rounded-2xl p-8 text-center shadow-lg shadow-ivy-primary/20 transition-all duration-300 hover:-translate-y-3 hover:scale-[1.02] hover:shadow-2xl hover:shadow-ivy-primary/30 md:-order-none order-first">
            <div className="w-16 h-16 mx-auto mb-5 rounded-full bg-white/20 flex items-center justify-center transition-transform duration-300 hover:scale-110 hover:rotate-6">
              <Sparkles className="w-9 h-9 text-white" />
            </div>
            <h3 className="font-montserrat text-xl font-semibold text-white mb-3">
              {language === 'vi' ? 'Công Nghệ Tiên Tiến' : 'Advanced Technology'}
            </h3>
            <p className="font-futura text-white/90 leading-relaxed">
              {language === 'vi' 
                ? 'Máy móc hiện đại nhập khẩu từ Mỹ, Hàn Quốc, đảm bảo hiệu quả tối ưu'
                : 'Modern machinery imported from USA, Korea, ensuring optimal efficiency'}
            </p>
          </div>

          {/* Card 3 */}
          <div className="bg-white dark:bg-white/5 border border-ivy-text-primary/10 dark:border-white/10 rounded-2xl p-8 text-center transition-all duration-300 hover:-translate-y-2 hover:shadow-xl hover:border-ivy-primary group">
            <div className="w-16 h-16 mx-auto mb-5 rounded-full bg-ivy-primary/10 dark:bg-ivy-primary/20 flex items-center justify-center transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6">
              <Award className="w-9 h-9 text-ivy-primary" />
            </div>
            <h3 className="font-montserrat text-xl font-semibold text-ivy-text-primary dark:text-white mb-3">
              {language === 'vi' ? 'Cam Kết Chất Lượng' : 'Quality Commitment'}
            </h3>
            <p className="font-futura text-ivy-text-secondary/70 dark:text-white/70 leading-relaxed">
              {language === 'vi' 
                ? 'Bảo hành dịch vụ, hỗ trợ chăm sóc sau liệu trình trọn đời'
                : 'Service warranty, lifetime post-treatment care support'}
            </p>
          </div>
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-col md:flex-row gap-4 justify-center items-center mb-10">
          <button 
            type="button" 
            onClick={() => openBooking()}
            className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-br from-ivy-gold to-[#a67d3a] text-white font-montserrat font-semibold shadow-lg shadow-ivy-gold/30 transition-all duration-300 hover:-translate-y-1 hover:scale-105 hover:shadow-xl hover:shadow-ivy-gold/40 active:scale-100 w-full md:w-auto justify-center"
          >
            <CalendarCheck className="w-5 h-5" />
            {language === 'vi' ? 'Đặt Lịch Ngay' : 'Book Now'}
          </button>
          <a 
            href="tel:0901234567" 
            className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-white dark:bg-transparent text-ivy-primary dark:text-ivy-primary-light border-2 border-ivy-primary dark:border-ivy-primary-light font-montserrat font-semibold transition-all duration-300 hover:bg-ivy-primary hover:text-white hover:-translate-y-1 hover:shadow-lg hover:shadow-ivy-primary/30 dark:hover:bg-ivy-primary-light dark:hover:text-ivy-text-primary w-full md:w-auto justify-center"
          >
            <Phone className="w-5 h-5" />
            {language === 'vi' ? 'Gọi: 090 123 4567' : 'Call: 090 123 4567'}
          </a>
        </div>

        {/* Trust Indicators */}
        <div className="flex flex-col md:flex-row justify-center items-center gap-8 pt-8 border-t border-ivy-text-primary/10 dark:border-white/10">
          <div className="flex items-center gap-2">
            <Users className="w-8 h-8 text-ivy-gold" />
            <span className="font-futura text-sm text-ivy-text-secondary/70 dark:text-white/70">
              {language === 'vi' ? '10,000+ Khách Hàng Tin Dùng' : '10,000+ Trusted Customers'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Star className="w-8 h-8 text-ivy-gold" />
            <span className="font-futura text-sm text-ivy-text-secondary/70 dark:text-white/70">
              {language === 'vi' ? '4.9/5 Đánh Giá Trên Google' : '4.9/5 Rating on Google'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <ClipboardCheck className="w-8 h-8 text-ivy-gold" />
            <span className="font-futura text-sm text-ivy-text-secondary/70 dark:text-white/70">
              {language === 'vi' ? 'Chứng Nhận Y Tế Quốc Tế' : 'International Medical Certification'}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
