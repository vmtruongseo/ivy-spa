"use client";

import React from "react";
import { ShieldCheck, Users, Microscope, CheckCircle2, Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface CoreValuesProps {
  data?: {
    features?: {
      icon: string;
      title: string;
      description: string;
      list?: string[];
      isPrimary?: boolean;
      badge?: string;
    }[];
  };
}

const ICON_MAP: Record<string, any> = {
  ShieldCheck,
  Users,
  Microscope,
};

const DEFAULT_FEATURES = [
  {
    icon: "ShieldCheck",
    title: "Chuẩn Y Khoa",
    description:
      "Quy trình đạt chuẩn y tế quốc tế, được kiểm định nghiêm ngặt. Đội ngũ bác sĩ & chuyên gia giàu kinh nghiệm với hơn 10 năm trong ngành thẩm mỹ.",
    list: [
      "Bác sĩ chuyên khoa",
      "Quy trình chuẩn y tế",
      "Giấy phép hành nghề",
    ],
  },
  {
    icon: "Users",
    title: "Đội Ngũ Chuyên Gia",
    description:
      "20+ chuyên gia được đào tạo bài bản tại Hàn Quốc, Thái Lan. Tay nghề vững vàng, tận tâm, luôn cập nhật xu hướng làm đẹp mới nhất.",
    list: [
      "Đào tạo quốc tế",
      "Tay nghề cao",
      "Tư vấn tận tâm",
    ],
    isPrimary: true,
    badge: "Điểm Mạnh",
  },
  {
    icon: "Microscope",
    title: "Công Nghệ Tiên Tiến",
    description:
      "Máy móc hiện đại nhập khẩu chính hãng từ Mỹ, Hàn Quốc. Pico Laser, HIFU, Thermage đảm bảo hiệu quả tối ưu và an toàn tuyệt đối.",
    list: [
      "Công nghệ mới nhất",
      "Nhập khẩu chính hãng",
      "An toàn tuyệt đối",
    ],
  },
];

export default function CoreValues({ data }: CoreValuesProps) {
  const features = (data?.features && data.features.length > 0) ? data.features : DEFAULT_FEATURES;

  return (
    <section className="py-20 bg-gradient-to-b from-ivy-body to-[rgba(10,186,181,0.02)] dark:from-ivy-body-dark dark:to-[rgba(16,200,194,0.05)]">
      <div className="container mx-auto px-6 max-w-[1280px]">
        {/* Section Header */}
        <div className="text-center mb-14">
          <span className="inline-block px-5 py-2 bg-[rgba(10,186,181,0.1)] rounded-full font-montserrat text-sm font-semibold text-ivy-primary uppercase tracking-wider mb-4">
            Tại Sao Chọn IVY
          </span>
          <h2 className="font-playfair text-4xl md:text-5xl font-bold text-ivy-ink dark:text-ivy-ink-dark">
            Cam Kết{" "}
            <span className="bg-gradient-to-r from-ivy-primary to-[#089a96] bg-clip-text text-transparent">
              Chất Lượng
            </span>
          </h2>
        </div>

        {/* Value Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {features.map((feature, index) => {
            const IconComponent = ICON_MAP[feature.icon] || ICON_MAP.ShieldCheck;
            
            return (
            <div
              key={index}
              className={cn(
                "relative p-8 md:p-10 rounded-[20px] transition-all duration-400 ease-out group",
                feature.isPrimary
                  ? "bg-gradient-to-br from-ivy-primary to-[#089d99] text-white scale-105 shadow-[0_12px_40px_rgba(10,186,181,0.25)] hover:scale-[1.08] hover:-translate-y-3 hover:shadow-[0_24px_60px_rgba(10,186,181,0.35)] z-10"
                  : "bg-white dark:bg-[#262929] border border-[rgba(43,44,40,0.08)] dark:border-[rgba(232,230,227,0.08)] hover:-translate-y-3 hover:shadow-[0_20px_60px_rgba(0,0,0,0.1)] hover:border-ivy-primary overflow-hidden"
              )}
            >
              {/* Top Gradient Border for non-primary cards */}
              {!feature.isPrimary && (
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-ivy-primary to-ivy-gold scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-400" />
              )}

              {/* Badge for Primary Card */}
              {feature.isPrimary && feature.badge && (
                <div className="absolute top-6 right-6 flex items-center gap-1 px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-xs font-bold uppercase tracking-wide text-white shadow-sm">
                  <Star className="w-3 h-3 fill-current" />
                  {feature.badge}
                </div>
              )}

              {/* Icon */}
              <div
                className={cn(
                  "w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 transition-all duration-400 group-hover:scale-115 group-hover:rotate-[10deg]",
                  feature.isPrimary
                    ? "bg-white/20 text-white"
                    : "bg-[rgba(10,186,181,0.1)] dark:bg-[rgba(16,200,194,0.15)] text-ivy-primary"
                )}
              >
                <IconComponent className="w-10 h-10" strokeWidth={1.5} />
              </div>

              {/* Title */}
              <h3
                className={cn(
                  "font-montserrat text-2xl font-semibold text-center mb-4",
                  feature.isPrimary
                    ? "text-white"
                    : "text-ivy-ink dark:text-ivy-ink-dark"
                )}
              >
                {feature.title}
              </h3>

              {/* Description */}
              <p
                className={cn(
                  "font-futura text-base leading-relaxed text-center mb-8",
                  feature.isPrimary
                    ? "text-white/90"
                    : "text-gray-600 dark:text-gray-300"
                )}
              >
                {feature.description}
              </p>

              {/* List */}
              <ul className="space-y-3">
                {feature.list?.map((item, i) => (
                  <li
                    key={i}
                    className={cn(
                      "flex items-center gap-3 font-futura text-sm font-medium",
                      feature.isPrimary
                        ? "text-white/95"
                        : "text-ivy-ink dark:text-ivy-ink-dark"
                    )}
                  >
                    <CheckCircle2
                      className={cn(
                        "w-5 h-5 shrink-0",
                        feature.isPrimary
                          ? "text-white/90"
                          : "text-ivy-primary"
                      )}
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          );
          })}
        </div>
      </div>
    </section>
  );
}
