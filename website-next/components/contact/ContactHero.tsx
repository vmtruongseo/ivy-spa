"use client";

import React from "react";
import { Phone, Mail, Facebook, ArrowRight, MapPin } from "lucide-react";

interface ContactHeroProps {
  heading?: string;
  subheading?: string;
  hotline?: string;
  email?: string;
  facebook?: string;
}

export default function ContactHero({
  heading = "Chúng Tôi Luôn Sẵn Sàng Lắng Nghe Bạn",
  subheading = "Đội ngũ tư vấn viên chuyên nghiệp của IVY sẽ hỗ trợ bạn 24/7. Liên hệ ngay để được tư vấn miễn phí và đặt lịch hẹn.",
  hotline = "905-232-7899",
  email = "IvyBeautyAndSpa@gmail.com",
  facebook = "ivybeautyspainc"
}: ContactHeroProps) {
  return (
    <section className="relative py-20 md:py-24 lg:py-32 px-6 md:px-8 bg-gradient-to-b from-ivy-primary/5 to-transparent overflow-hidden">
      {/* Background Decoration */}
      <div className="absolute top-0 left-0 w-full h-full z-0 pointer-events-none">
        <div className="absolute -top-[30%] -right-[10%] w-[700px] h-[700px] bg-gradient-to-br from-ivy-primary/10 to-transparent rounded-full opacity-50 blur-3xl"></div>
      </div>

      <div className="container mx-auto relative z-10 text-center">
        <span className="inline-flex items-center gap-2 px-5 py-2 bg-ivy-primary/10 text-ivy-primary font-montserrat text-xs sm:text-sm font-semibold uppercase tracking-widest rounded-full mb-6 border border-ivy-primary/20">
          LIÊN HỆ
        </span>
        
        <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-playfair font-bold text-ivy-ink mb-6 leading-tight max-w-4xl mx-auto" dangerouslySetInnerHTML={{ __html: heading.replace(/\n/g, '<br/>') }}>
        </h1>
        
        <p className="max-w-2xl mx-auto text-sm sm:text-base md:text-lg text-gray-600 mb-12 sm:mb-16 px-4 leading-relaxed font-futura">
          {subheading}
        </p>

        {/* Quick Contacts */}
        <div className="max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5 sm:gap-7 lg:gap-8 mb-10 sm:mb-14">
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

          {/* Facebook */}
          <a href={`https://www.facebook.com/${facebook}`} target="_blank" rel="noopener noreferrer" className="group p-6 bg-white rounded-2xl shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-gray-100 flex items-center gap-4 text-left sm:col-span-2 md:col-span-1">
            <div className="w-12 h-12 flex items-center justify-center bg-gradient-to-br from-ivy-primary to-[#088C88] rounded-xl text-white shadow-lg shadow-ivy-primary/20 group-hover:scale-110 transition-transform duration-300">
              <Facebook className="w-6 h-6" />
            </div>
            <div>
              <div className="font-montserrat text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Facebook</div>
              <div className="font-montserrat text-base font-bold text-ivy-ink group-hover:text-ivy-primary transition-colors">{facebook}</div>
            </div>
          </a>
        </div>

        {/* Action Links */}
        <div className="flex flex-col sm:flex-row justify-center items-center gap-6 sm:gap-10">
          <a href="#contact-form-section" className="group font-montserrat font-semibold text-sm sm:text-base text-ivy-ink hover:text-ivy-primary transition-colors duration-300 flex items-center gap-2">
            Gửi Tin Nhắn
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </a>
          <a href="#branch-locations" className="group font-montserrat font-semibold text-sm sm:text-base text-ivy-ink hover:text-ivy-primary transition-colors duration-300 flex items-center gap-2">
            Xem Chi Nhánh
            <MapPin className="w-4 h-4 group-hover:-translate-y-1 transition-transform" />
          </a>
        </div>
      </div>
    </section>
  );
}
