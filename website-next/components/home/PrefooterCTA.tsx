"use client";

import React from "react";
import { BadgeCheck, Sparkles, Award, Calendar, Phone, Users, Star, ClipboardCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { useBooking } from '@/components/features/booking/BookingContext';

export default function PrefooterCTA() {
  const { openBooking } = useBooking();

  return (
    <section className="relative py-20 overflow-hidden bg-gradient-to-br from-[rgba(10,186,181,0.05)] to-[rgba(191,152,80,0.05)] dark:from-[rgba(16,200,194,0.05)] dark:to-[rgba(191,152,80,0.05)]">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-30 pointer-events-none" style={{ backgroundImage: "radial-gradient(circle at 20% 20%, rgba(10,186,181,0.1) 0%, transparent 20%), radial-gradient(circle at 80% 80%, rgba(191,152,80,0.1) 0%, transparent 20%)" }}></div>

      <div className="container mx-auto px-6 max-w-[1200px] relative z-10">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="font-playfair text-4xl md:text-5xl font-bold text-ivy-ink dark:text-ivy-ink-dark mb-4 leading-tight">
            Trải Nghiệm Dịch Vụ Đẳng Cấp<br />
            Tại IVY Beauty & Spa
          </h2>
          <p className="font-futura text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Đặt lịch hôm nay để nhận tư vấn miễn phí từ chuyên gia và ưu đãi hấp dẫn
          </p>
        </div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {/* Card 1 */}
          <div className="bg-white dark:bg-[#262929] p-8 rounded-2xl shadow-sm border border-[rgba(43,44,40,0.05)] dark:border-[rgba(232,230,227,0.05)] text-center transition-transform hover:-translate-y-1 hover:shadow-md">
            <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-ivy-primary/10 flex items-center justify-center text-ivy-primary">
              <BadgeCheck className="w-7 h-7" />
            </div>
            <h3 className="font-montserrat text-lg font-bold text-ivy-ink dark:text-white mb-2">Chuẩn Y Khoa</h3>
            <p className="font-futura text-sm text-gray-500 dark:text-gray-400">
              Đội ngũ chuyên gia giàu kinh nghiệm, quy trình đạt chuẩn y tế quốc tế
            </p>
          </div>

          {/* Card 2 (Primary) */}
          <div className="bg-white dark:bg-[#262929] p-8 rounded-2xl shadow-lg border border-ivy-primary/20 text-center transform md:-translate-y-4 relative z-10">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-ivy-primary flex items-center justify-center text-white shadow-lg shadow-ivy-primary/30">
              <Sparkles className="w-8 h-8" />
            </div>
            <h3 className="font-montserrat text-xl font-bold text-ivy-ink dark:text-white mb-2">Công Nghệ Tiên Tiến</h3>
            <p className="font-futura text-sm text-gray-500 dark:text-gray-400">
              Máy móc hiện đại nhập khẩu từ Mỹ, Hàn Quốc, đảm bảo hiệu quả tối ưu
            </p>
          </div>

          {/* Card 3 */}
          <div className="bg-white dark:bg-[#262929] p-8 rounded-2xl shadow-sm border border-[rgba(43,44,40,0.05)] dark:border-[rgba(232,230,227,0.05)] text-center transition-transform hover:-translate-y-1 hover:shadow-md">
            <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-ivy-primary/10 flex items-center justify-center text-ivy-primary">
              <Award className="w-7 h-7" />
            </div>
            <h3 className="font-montserrat text-lg font-bold text-ivy-ink dark:text-white mb-2">Cam Kết Chất Lượng</h3>
            <p className="font-futura text-sm text-gray-500 dark:text-gray-400">
              Bảo hành dịch vụ, hỗ trợ chăm sóc sau liệu trình trọn đời
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
          <button 
            className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-ivy-primary text-white font-montserrat font-bold text-lg hover:bg-ivy-primary-hover transition-all shadow-lg hover:shadow-xl hover:-translate-y-1 min-w-[200px]"
            onClick={() => openBooking()}
          >
            <Calendar className="w-6 h-6" />
            Đặt Lịch Ngay
          </button>
          <a
            href="tel:0901234567"
            className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-white dark:bg-[#262929] text-ivy-ink dark:text-white border border-gray-200 dark:border-gray-700 font-montserrat font-bold text-lg hover:bg-gray-50 dark:hover:bg-[#333] transition-all shadow-sm hover:shadow-md min-w-[200px]"
          >
            <Phone className="w-6 h-6" />
            Gọi: 090 123 4567
          </a>
        </div>

        {/* Trust Indicators */}
        <div className="flex flex-wrap justify-center gap-6 md:gap-12 text-sm font-futura font-medium text-gray-500 dark:text-gray-400">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-ivy-primary" />
            <span>10,000+ Khách Hàng Tin Dùng</span>
          </div>
          <div className="flex items-center gap-2">
            <Star className="w-5 h-5 text-ivy-gold" />
            <span>4.9/5 Đánh Giá Trên Google</span>
          </div>
          <div className="flex items-center gap-2">
            <ClipboardCheck className="w-5 h-5 text-ivy-primary" />
            <span>Chứng Nhận Y Tế Quốc Tế</span>
          </div>
        </div>
      </div>
    </section>
  );
}
