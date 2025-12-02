"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Stethoscope } from "lucide-react";
import { cn } from "@/lib/utils";

interface AboutSectionProps {
  data?: {
    badge?: string;
    title?: string;
    subtitle?: string;
    description1?: string;
    description2?: string;
    stats?: {
      value: string;
      label: string;
    }[];
  };
}

const DEFAULT_STATS = [
  { value: "8+", label: "Năm Kinh Nghiệm" },
  { value: "20K+", label: "Khách Hàng Tin Dùng" },
  { value: "3", label: "Cơ Sở" },
  { value: "35+", label: "Chuyên Viên" },
];

export default function AboutSection({ data }: AboutSectionProps) {
  const stats = (data?.stats && data.stats.length > 0) ? data.stats : DEFAULT_STATS;

  return (
    <section className="py-24 bg-ivy-body dark:bg-ivy-body-dark relative overflow-hidden">
      <div className="container mx-auto px-6 max-w-[1280px]">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.2fr] gap-12 lg:gap-20 items-center">
          {/* Content Side */}
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-5 py-2 bg-gradient-to-br from-[rgba(10,186,181,0.1)] to-[rgba(10,186,181,0.05)] border border-[rgba(10,186,181,0.2)] rounded-full text-ivy-primary font-montserrat text-sm font-semibold uppercase tracking-widest mb-6">
              {data?.badge || "Về Chúng Tôi"}
            </div>

            <h2 className="font-playfair text-4xl md:text-5xl font-bold text-ivy-ink dark:text-ivy-ink-dark mb-6 leading-tight">
              {data?.title || "IVY Beauty & Spa"}
              <span className="block mt-2 bg-gradient-to-r from-ivy-primary to-[#089a96] bg-clip-text text-transparent">
                {data?.subtitle || "Điểm Đến Thẩm Mỹ Y Khoa Hàng Đầu"}
              </span>
            </h2>

            <div className="font-futura text-base leading-relaxed text-gray-600 dark:text-gray-300 space-y-5 mb-10">
              <p>
                {data?.description1 || "Tại IVY Beauty & Spa, chúng tôi kết hợp tinh hoa dưỡng da phương Đông với công nghệ điều trị tiên tiến nhất từ Bắc Mỹ, nhằm mang đến làn da khỏe đẹp với hiệu quả rõ rệt và bền vững."}
              </p>
              <p>
                {data?.description2 || (
                  <>
                    Mỗi liệu trình tại IVY là sự kết tinh giữa{" "}
                    <strong className="text-ivy-ink dark:text-ivy-primary font-semibold">
                      chuyên môn vững vàng
                    </strong>
                    ,{" "}
                    <strong className="text-ivy-ink dark:text-ivy-primary font-semibold">
                      sự tận tâm
                    </strong>{" "}
                    và{" "}
                    <strong className="text-ivy-ink dark:text-ivy-primary font-semibold">
                      tinh thần tỉ mỉ
                    </strong>{" "}
                    - những giá trị mà chúng tôi gìn giữ trong từng bước chăm sóc
                    làn da của khách hàng.
                  </>
                )}
              </p>
              <div className="p-5 md:p-6 bg-gradient-to-r from-[rgba(10,186,181,0.1)] to-transparent border-l-4 border-ivy-primary rounded-r-xl text-lg font-medium text-ivy-ink dark:text-ivy-ink-dark">
                Với sự tin yêu của hàng ngàn khách hàng, IVY không chỉ là một
                medispa - mà còn là nơi bạn tìm thấy sự an tâm, tái sinh và vẻ
                đẹp hoàn toàn tự tin từ chính làn da của mình.
              </div>
            </div>

            <div className="flex flex-wrap gap-4">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 px-8 py-3 bg-ivy-primary text-white rounded-full font-montserrat font-semibold hover:bg-[#089a96] transition-colors shadow-lg shadow-ivy-primary/20 group"
              >
                <span>Khám Phá Câu Chuyện IVY</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                href="/services"
                className="inline-flex items-center gap-2 px-8 py-3 border-2 border-ivy-primary text-ivy-primary rounded-full font-montserrat font-semibold hover:bg-ivy-primary hover:text-white transition-all"
              >
                <span>Xem Dịch Vụ</span>
                <Stethoscope className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Stats Side */}
          <div className="flex flex-col gap-6">
            {/* Team Image */}
            <div className="relative w-full h-[300px] md:h-[380px] rounded-[32px] overflow-hidden shadow-[0_24px_64px_rgba(10,186,181,0.15)] group">
              <Image
                src="/assets/images/mock/team-ai.png"
                alt="IVY Beauty & Spa Team"
                fill
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute bottom-6 left-6 px-6 py-3 bg-white/95 dark:bg-[#1a1d1d]/95 backdrop-blur-md rounded-full font-montserrat font-semibold text-sm text-ivy-ink dark:text-ivy-ink-dark shadow-lg">
                ✨ IVY Team
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-4">
              {stats.map((stat, index) => (
                <div
                  key={index}
                  className="relative p-6 md:p-8 bg-white/80 dark:bg-[#1a1d1d]/70 backdrop-blur-xl rounded-3xl border border-[rgba(10,186,181,0.15)] dark:border-[rgba(232,230,227,0.12)] text-center group hover:-translate-y-2 hover:bg-white/95 dark:hover:bg-[#1a1d1d]/90 hover:border-ivy-primary hover:shadow-[0_24px_64px_rgba(10,186,181,0.2)] transition-all duration-500 overflow-hidden"
                >
                  {/* Top Gradient Line */}
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-16 h-1 bg-gradient-to-r from-transparent via-ivy-primary to-transparent rounded-b opacity-0 group-hover:opacity-100 transition-opacity duration-400" />
                  
                  {/* Background Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-br from-[rgba(10,186,181,0.08)] to-[rgba(191,152,80,0.08)] opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-10" />

                  <div className="font-playfair text-4xl md:text-5xl font-bold bg-gradient-to-br from-ivy-primary to-[#089a96] bg-clip-text text-transparent mb-3 drop-shadow-sm">
                    {stat.value}
                  </div>
                  <div className="font-montserrat text-xs md:text-sm font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-widest">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
