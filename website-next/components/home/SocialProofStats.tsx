"use client";

import React from "react";
import { Star, Users, BadgeCheck } from "lucide-react";
import { cn } from "@/lib/utils";

interface SocialProofStatsProps {
  stats?: {
    value: string;
    label: string;
    sublabel?: string;
    icon: string;
  }[];
}

const ICON_MAP: Record<string, any> = {
  Star,
  Users,
  BadgeCheck,
};

const DEFAULT_STATS = [
  {
    id: 1,
    value: "4.9",
    label: "Đánh giá trung bình",
    sublabel: "Từ 2,847 đánh giá",
    icon: "Star"
  },
  {
    id: 2,
    value: "10,000+",
    label: "Khách hàng hài lòng",
    sublabel: "Tại 3 chi nhánh",
    icon: "Users"
  },
  {
    id: 3,
    value: "98%",
    label: "Tỷ lệ quay lại",
    sublabel: "Khách hàng trung thành",
    icon: "BadgeCheck"
  }
];

export default function SocialProofStats({ stats }: SocialProofStatsProps) {
  const displayStats = (stats && stats.length > 0) ? stats : DEFAULT_STATS;

  return (
    <section className="py-20 bg-ivy-body dark:bg-ivy-body-dark">
      <div className="container mx-auto px-6 max-w-[1200px]">
        {/* Header */}
        <div className="text-center mb-12">
          <span className="inline-block px-4 py-1.5 bg-[rgba(10,186,181,0.1)] text-ivy-primary font-montserrat text-sm font-semibold uppercase tracking-widest rounded-full mb-4">
            ĐÁNH GIÁ KHÁCH HÀNG
          </span>
          <h2 className="font-playfair text-4xl md:text-5xl font-bold text-ivy-ink dark:text-ivy-ink-dark mb-4">
            Hơn <span className="text-ivy-primary">10,000+</span> Khách Hàng Tin Tưởng
          </h2>
          <p className="font-futura text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Đọc những phản hồi chân thực từ khách hàng đã trải nghiệm dịch vụ tại IVY Beauty & Spa
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {displayStats.map((stat, index) => {
            const IconComponent = ICON_MAP[stat.icon] || Star;
            return (
              <div
                key={index}
                className={cn(
                  "group bg-white dark:bg-[#262929] border border-[rgba(43,44,40,0.08)] dark:border-[rgba(232,230,227,0.08)] rounded-2xl p-8 md:p-10 text-center transition-all duration-400 hover:-translate-y-2 hover:shadow-[0_12px_40px_rgba(10,186,181,0.15)] hover:border-ivy-primary",
                  // Center the last item on tablet screens
                  index === 2 ? "md:col-span-2 lg:col-span-1 md:max-w-[400px] md:mx-auto lg:max-w-none lg:mx-0" : ""
                )}
              >
                {/* Icon */}
                <div className="w-18 h-18 mx-auto mb-6 rounded-full bg-gradient-to-br from-[rgba(10,186,181,0.1)] to-[rgba(10,186,181,0.05)] flex items-center justify-center transition-all duration-400 group-hover:bg-ivy-primary group-hover:scale-110 group-hover:rotate-6">
                  <IconComponent className="w-9 h-9 text-ivy-primary transition-colors duration-400 group-hover:text-white" />
                </div>

                {/* Content */}
                <div className="font-playfair text-[52px] font-bold text-ivy-primary mb-3 leading-none">
                  {stat.value}
                </div>
                <div className="font-montserrat text-base font-semibold text-ivy-ink dark:text-ivy-ink-dark mb-2">
                  {stat.label}
                </div>
                <div className="font-futura text-sm text-gray-500 dark:text-gray-400">
                  {stat.sublabel}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
