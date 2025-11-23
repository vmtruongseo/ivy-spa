"use client";

import React from "react";
import Image from "next/image";
import { Brain, Heart, HandHeart } from "lucide-react";
import { cn } from "@/lib/utils";

const PILLARS = [
  {
    id: 1,
    title: "Chuyên Môn Vững Vàng",
    description: "Đội ngũ chuyên viên được đào tạo bài bản, chuẩn y khoa",
    icon: Brain
  },
  {
    id: 2,
    title: "Sự Tận Tâm",
    description: "Chăm sóc từng khách hàng như người thân trong gia đình",
    icon: Heart
  },
  {
    id: 3,
    title: "Tinh Thần Tử Tế",
    description: "Lắng nghe, thấu hiểu và đồng hành cùng hành trình làm đẹp",
    icon: HandHeart
  }
];

export default function AboutIntro() {
  return (
    <section className="pt-20 bg-ivy-body dark:bg-ivy-body-dark">
      <div className="container mx-auto px-6 max-w-[1280px]">
        <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-12 lg:gap-20 items-center mb-16">
          {/* Content */}
          <div>
            <span className="inline-block px-5 py-2 bg-[rgba(10,186,181,0.1)] text-ivy-primary font-montserrat text-sm font-semibold uppercase tracking-widest rounded-full mb-6">
              Về Chúng Tôi
            </span>
            <h1 className="font-playfair text-5xl md:text-[56px] font-bold text-ivy-ink dark:text-ivy-ink-dark leading-[1.1] mb-8">
              IVY Beauty & Spa
              <span className="block font-montserrat font-semibold text-ivy-primary text-2xl md:text-[28px] mt-3 tracking-wide">
                Điểm Đến Thẩm Mỹ Y Khoa Hàng Đầu
              </span>
            </h1>

            <div className="font-futura text-[17px] leading-[1.8] text-gray-700 dark:text-gray-300 mb-12 space-y-5">
              <p className="text-xl font-medium text-ivy-ink dark:text-ivy-ink-dark leading-[1.7]">
                Tại IVY Beauty & Spa, chúng tôi kết hợp tinh hoa dưỡng da phương Đông với công nghệ 
                điều trị tiên tiến nhất từ Bắc Mỹ, nhằm mang đến làn da khỏe đẹp với hiệu quả rõ rệt và bền vững.
              </p>
              <p>
                Mỗi liệu trình tại IVY là sự kết tinh giữa <strong className="text-ivy-gold font-semibold">chuyên môn vững vàng</strong>, 
                <strong className="text-ivy-gold font-semibold"> sự tận tâm</strong> và <strong className="text-ivy-gold font-semibold">tinh thần tử tế</strong> - những giá trị mà 
                chúng tôi gìn giữ trong từng bước chăm sóc làn da của khách hàng.
              </p>
            </div>

            {/* Pillars */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {PILLARS.map((pillar) => (
                <div key={pillar.id} className="bg-white dark:bg-[#262929] p-6 rounded-2xl border border-[rgba(43,44,40,0.08)] dark:border-[rgba(232,230,227,0.08)] shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1">
                  <div className="w-12 h-12 rounded-full bg-ivy-primary/10 flex items-center justify-center text-ivy-primary mb-4">
                    <pillar.icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-montserrat text-lg font-bold text-ivy-ink dark:text-white mb-2">
                    {pillar.title}
                  </h3>
                  <p className="font-futura text-sm text-gray-500 dark:text-gray-400">
                    {pillar.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Visual */}
          <div className="relative">
            <div className="relative rounded-[32px] overflow-hidden shadow-2xl aspect-[3/4] lg:aspect-auto lg:h-[600px]">
              <Image
                src="https://images.unsplash.com/photo-1560066984-138dadb4c035?w=600&h=800&fit=crop&q=80"
                alt="IVY Beauty & Spa Facility"
                fill
                className="object-cover"
              />
              {/* Badge */}
              <div className="absolute bottom-8 left-8 bg-white/90 dark:bg-[#262929]/90 backdrop-blur-md p-6 rounded-2xl shadow-lg border border-white/50 dark:border-gray-700">
                <div className="font-playfair text-4xl font-bold text-ivy-primary mb-1">8+</div>
                <div className="font-montserrat text-sm font-semibold text-ivy-ink dark:text-white uppercase tracking-wide">
                  Năm Kinh Nghiệm
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quote */}
        <div className="pb-20">
          <div className="relative bg-gradient-to-br from-[rgba(10,186,181,0.08)] to-[rgba(10,186,181,0.03)] border-2 border-[rgba(10,186,181,0.15)] rounded-2xl p-12 md:p-16 text-center">
            <div className="absolute -top-8 left-1/2 -translate-x-1/2 font-playfair text-[100px] leading-none text-ivy-primary/10 select-none">
              &ldquo;
            </div>
            <p className="relative z-10 font-playfair text-xl md:text-2xl font-medium italic text-ivy-ink dark:text-ivy-ink-dark leading-relaxed max-w-4xl mx-auto">
              "Với sự tin yêu của hàng ngàn khách hàng, IVY không chỉ là một medispa - 
              mà còn là nơi bạn tìm thấy sự an tâm, tái sinh và vẻ đẹp hoàn toàn tự tin 
              từ chính làn da của mình."
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
