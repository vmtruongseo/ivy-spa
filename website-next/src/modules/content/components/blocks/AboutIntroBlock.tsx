"use client";

import React from 'react';
import Image from 'next/image';
import { Brain, Heart, HandHeart } from 'lucide-react';

type Pillar = {
  title: string;
  description: string;
  icon: 'brain' | 'heart' | 'handHeart';
};

type AboutIntroBlockProps = {
  heading?: string;
  subheading?: string;
  description?: string;
  leadText?: string;
  pillars?: Pillar[];
  imageUrl?: string;
  badgeNumber?: string;
  badgeText?: string;
  quote?: string;
};

const iconMap = {
  brain: Brain,
  heart: Heart,
  handHeart: HandHeart,
};

const defaultPillars: Pillar[] = [
  {
    icon: 'brain',
    title: 'Chuyên Môn Vững Vàng',
    description: 'Đội ngũ chuyên viên được đào tạo bài bản, chuẩn y khoa'
  },
  {
    icon: 'heart',
    title: 'Sự Tận Tâm',
    description: 'Chăm sóc từng khách hàng như người thân trong gia đình'
  },
  {
    icon: 'handHeart',
    title: 'Tinh Thần Tử Tế',
    description: 'Lắng nghe, thấu hiểu và đồng hành cùng hành trình làm đẹp'
  }
];

export const AboutIntroBlock: React.FC<AboutIntroBlockProps> = ({
  heading = 'IVY Beauty & Spa',
  subheading = 'Điểm Đến Thẩm Mỹ Y Khoa Hàng Đầu',
  description,
  leadText = 'Tại IVY Beauty & Spa, chúng tôi kết hợp tinh hoa dưỡng da phương Đông với công nghệ điều trị tiên tiến nhất từ Bắc Mỹ, nhằm mang đến làn da khỏe đẹp với hiệu quả rõ rệt và bền vững.',
  pillars = defaultPillars,
  imageUrl = 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=600&h=800&fit=crop&q=80',
  badgeNumber = '8+',
  badgeText = 'Năm Kinh Nghiệm',
  quote = 'Với sự tin yêu của hàng ngàn khách hàng, IVY không chỉ là một medispa - mà còn là nơi bạn tìm thấy sự an tâm, tái sinh và vẻ đẹp hoàn toàn tự tin từ chính làn da của mình.'
}) => {
  return (
    <section className="py-16 md:py-24 bg-white dark:bg-[#1a1d1d]">
      <div className="max-w-[1280px] mx-auto px-6 md:px-10">
        {/* Main Grid: Content + Image */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-12 lg:gap-20 items-center">
          {/* Content Column */}
          <div>
            <span className="inline-block px-5 py-2 bg-[rgba(10,186,181,0.1)] text-ivy-primary rounded-full font-montserrat text-sm font-semibold uppercase tracking-wider mb-6">
              Về Chúng Tôi
            </span>

            <h1 className="font-playfair text-4xl md:text-5xl lg:text-[56px] font-bold text-ivy-ink dark:text-white leading-tight mb-4">
              {heading}
              <span className="block font-montserrat font-semibold text-ivy-primary text-xl md:text-2xl lg:text-[28px] mt-3 tracking-wide">
                {subheading}
              </span>
            </h1>

            <div className="font-futura text-base md:text-lg leading-relaxed text-gray-700 dark:text-gray-300 mb-8">
              <p className="text-lg md:text-xl font-medium text-ivy-ink dark:text-white leading-relaxed mb-5">
                {leadText}
              </p>
              {description && (
                <p dangerouslySetInnerHTML={{ __html: description }} />
              )}
            </div>

            {/* Pillar Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-10">
              {pillars?.map((pillar, index) => {
                const Icon = iconMap[pillar.icon] || Heart;
                return (
                  <div
                    key={index}
                    className="text-center p-6 bg-white dark:bg-[#262929] border-2 border-[rgba(191,152,80,0.15)] rounded-2xl hover:border-[#BF9850] hover:shadow-lg hover:-translate-y-2 transition-all duration-300"
                  >
                    <div className="w-[72px] h-[72px] mx-auto mb-5 bg-gradient-to-br from-[rgba(191,152,80,0.12)] to-[rgba(191,152,80,0.08)] rounded-full flex items-center justify-center">
                      <Icon size={36} className="text-[#BF9850]" />
                    </div>
                    <h3 className="font-montserrat text-base font-semibold text-ivy-ink dark:text-white mb-3">
                      {pillar.title}
                    </h3>
                    <p className="font-futura text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                      {pillar.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Image Column */}
          <div className="relative order-first lg:order-last">
            <div className="relative rounded-3xl overflow-hidden shadow-2xl">
              <Image
                src={imageUrl}
                alt="IVY Beauty & Spa Facility"
                width={600}
                height={800}
                className="w-full h-[400px] lg:h-[600px] object-cover"
              />
              {/* Badge */}
              <div className="absolute bottom-6 right-6 bg-white dark:bg-[#2B2C28] p-5 rounded-2xl shadow-xl text-center">
                <span className="block font-playfair text-4xl lg:text-5xl font-bold text-[#BF9850] leading-none">
                  {badgeNumber}
                </span>
                <span className="block font-montserrat text-sm font-semibold text-gray-600 dark:text-gray-400 mt-2">
                  {badgeText}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Quote Section */}
        {quote && (
          <div className="max-w-[1280px] mx-auto mt-16 px-0">
            <div className="relative font-playfair text-lg md:text-xl font-medium italic text-ivy-ink dark:text-white py-10 px-8 md:px-16 bg-gradient-to-br from-[rgba(10,186,181,0.08)] to-[rgba(10,186,181,0.03)] rounded-2xl border-2 border-[rgba(10,186,181,0.15)] text-center leading-relaxed">
              <span className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-6 font-playfair text-[120px] md:text-[200px] font-bold text-[rgba(10,186,181,0.05)] leading-none pointer-events-none select-none">
                "
              </span>
              "{quote}"
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
