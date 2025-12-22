'use client';

import React, { useState } from 'react';
import { Store, TrendingUp, Trophy, Zap, Sparkles, CheckCircle2, Calendar, Star, ChevronLeft, ChevronRight } from 'lucide-react';
import Image from 'next/image';

// Map string keys to Lucide icons
const iconMap: Record<string, any> = {
  store: Store,
  trendingUp: TrendingUp,
  trophy: Trophy,
  zap: Zap,
  sparkles: Sparkles,
};

export type BrandStoryProps = {
  timeline?: {
    year: string;
    title: string;
    description: string;
    icon: string; // string key for icon
    highlights?: string[];
    current?: boolean;
  }[];
  title?: string;
  subtitle?: string;
};

const DEFAULT_TIMELINE = [
  {
    year: '2017',
    title: 'Khởi Đầu Với Tâm Huyết',
    icon: 'store',
    description: 'IVY Beauty & Spa chính thức khai trương cơ sở đầu tiên tại Hải Phòng với đội ngũ 5 chuyên viên. Sứ mệnh: Mang đến dịch vụ làm đẹp chất lượng cao với công nghệ Hàn Quốc.',
    highlights: [
      'Diện tích 120m² tại trung tâm thành phố',
      '5 phòng điều trị riêng biệt',
      '100+ khách hàng trong tháng đầu tiên'
    ]
  },
  {
    year: '2019',
    title: 'Mở Rộng Quy Mô',
    icon: 'trendingUp',
    description: 'Khai trương chi nhánh thứ 2 với diện tích gấp đôi. Bổ sung thêm dịch vụ phun xăm thẩm mỹ và chăm sóc da chuyên sâu. Đội ngũ tăng lên 18 nhân viên.',
    highlights: [
      'Diện tích 250m² với 10 phòng điều trị',
      'Nhập khẩu thiết bị IPL & RF từ Hàn Quốc',
      'Phục vụ 5.000+ khách hàng/năm'
    ]
  },
  {
    year: '2021',
    title: 'Gặt Hái Thành Công',
    icon: 'trophy',
    description: 'Nhận giải thưởng "Top 10 Spa Uy Tín Hải Phòng" và chứng nhận ISO 9001:2015. Tỷ lệ khách hàng quay lại đạt 92%, đánh giá trung bình 4.9/5 sao.',
    highlights: [
      '3 giải thưởng ngành làm đẹp',
      'Chứng nhận chất lượng quốc tế',
      '10.000+ khách hàng thân thiết'
    ]
  },
  {
    year: '2023',
    title: 'Đầu Tư Công Nghệ',
    icon: 'zap',
    description: 'Nâng cấp toàn bộ hệ thống thiết bị với công nghệ AI skin analysis và laser Pico thế hệ mới. Ra mắt hệ thống đặt lịch online và ứng dụng chăm sóc khách hàng.',
    highlights: [
      'Máy phân tích da AI VISIA',
      'Laser PicoWay Resolve',
      'Hệ thống CRM tự động hóa'
    ]
  },
  {
    year: '2024',
    title: 'Hiện Tại & Tương Lai',
    icon: 'sparkles',
    description: 'Khai trương chi nhánh thứ 3 tại khu vực trung tâm. Đội ngũ 35+ chuyên viên giàu kinh nghiệm. Đang triển khai dự án franchising và mở rộng ra các tỉnh thành.',
    highlights: [
      '3 cơ sở với diện tích 800m²',
      'Phục vụ 20.000+ khách hàng/năm',
      'Đối tác độc quyền thương hiệu Hàn'
    ],
    current: true
  }
];

const testimonials = [
  {
    name: 'Chị Minh Anh',
    role: 'Khách hàng thân thiết 3 năm',
    content: 'Tôi đã trải nghiệm nhiều spa nhưng IVY thực sự khác biệt. Từ cách tư vấn, liệu trình điều trị đến kết quả - tất cả đều vượt mong đợi. Da tôi đã cải thiện rõ rệt sau 3 tháng.',
    rating: 5
  },
  {
    name: 'Chị Thu Hà',
    role: 'Khách hàng VIP',
    content: 'Đội ngũ IVY rất chuyên nghiệp và tận tâm. Họ không chỉ làm đẹp cho làn da mà còn tư vấn cách chăm sóc hàng ngày. Giá cả hợp lý, chất lượng tuyệt vời!',
    rating: 5
  },
  {
    name: 'Chị Phương Linh',
    role: 'Khách hàng 5 năm',
    content: 'Không gian spa sang trọng, sạch sẽ. Công nghệ hiện đại kết hợp với bàn tay vàng của chuyên viên. Sau mỗi lần đến IVY, tôi cảm thấy tự tin và tràn đầy năng lượng.',
    rating: 5
  },
  {
    name: 'Chị Hương Giang',
    role: 'Khách hàng thân thiết',
    content: 'IVY là nơi tôi tin tưởng gửi gắm làn da của mình. Các chị em ở đây không chỉ chuyên môn giỏi mà còn rất tử tế, luôn lắng nghe và thấu hiểu nhu cầu khách hàng.',
    rating: 5
  }
];

export default function BrandStory({ timeline, title, subtitle }: BrandStoryProps) {
  const displayTimeline = timeline || DEFAULT_TIMELINE;
  const [currentSlide, setCurrentSlide] = useState(0);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % testimonials.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  return (
    <section className="py-24 bg-white">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-ivy-primary font-montserrat text-sm font-semibold uppercase tracking-widest mb-4 block">
            Hành Trình 8 Năm
          </span>
          <h2 className="text-4xl md:text-5xl font-playfair font-bold text-ivy-text mb-6">
            {title ? <span dangerouslySetInnerHTML={{ __html: title }} /> : <>Câu Chuyện <span className="text-ivy-gold">IVY Beauty & Spa</span></>}
          </h2>
          <p className="text-lg text-gray-600 font-futura">
            {subtitle || "Từ một spa nhỏ đến thương hiệu làm đẹp y khoa uy tín hàng đầu, IVY luôn đặt chất lượng và sự hài lòng của khách hàng lên trên hết."}
          </p>
        </div>

        {/* Timeline */}
        <div className="relative max-w-5xl mx-auto mb-24">
          {/* Vertical Line */}
          <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-0.5 bg-gray-200 transform md:-translate-x-1/2"></div>

          <div className="space-y-12">
            {displayTimeline.map((item, index) => {
              const Icon = iconMap[item.icon as keyof typeof iconMap] || Store;
              const isEven = index % 2 === 0;

              return (
                <div key={item.year} className={`relative flex flex-col md:flex-row ${isEven ? 'md:flex-row-reverse' : ''} items-start md:items-center`}>
                  {/* Timeline Dot */}
                  <div className="absolute left-4 md:left-1/2 w-4 h-4 rounded-full bg-ivy-primary border-4 border-white shadow-md transform -translate-x-1/2 z-10 mt-6 md:mt-0"></div>

                  {/* Content */}
                  <div className="w-full md:w-1/2 pl-12 md:pl-0 md:px-12">
                    <div className={`bg-white p-8 rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl transition-shadow duration-300 ${item.current ? 'border-ivy-primary ring-1 ring-ivy-primary/20' : ''}`}>
                      <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 rounded-full bg-ivy-primary/10 flex items-center justify-center text-ivy-primary">
                          <Icon className="w-6 h-6" />
                        </div>
                        <span className="text-2xl font-playfair font-bold text-ivy-gold">{item.year}</span>
                      </div>

                      <h3 className="text-xl font-playfair font-bold text-ivy-text mb-3">{item.title}</h3>
                      <p className="text-gray-600 mb-6 font-futura text-sm leading-relaxed">
                        {item.description}
                      </p>

                      {item.highlights && item.highlights.length > 0 && (
                        <ul className="space-y-2">
                          {item.highlights.map((highlight, idx) => (
                            <li key={idx} className="flex items-start gap-2 text-sm text-gray-700">
                              <CheckCircle2 className="w-4 h-4 text-ivy-primary mt-0.5 flex-shrink-0" />
                              <span>{highlight}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>

                  {/* Empty space for the other side */}
                  <div className="hidden md:block w-1/2"></div>
                </div>
              );
            })}
          </div>
        </div>

        {/* CTA */}
        <div className="text-center mb-24">
          <p className="text-xl font-playfair italic text-gray-600 mb-6">Cùng IVY viết tiếp câu chuyện đẹp của bạn</p>
          <button className="inline-flex items-center gap-2 bg-ivy-primary text-white px-8 py-4 rounded-full font-montserrat font-semibold hover:bg-ivy-primary-hover transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-1">
            <Calendar className="w-5 h-5" />
            Đặt Lịch Ngay
          </button>
        </div>

        {/* Testimonials Slider */}
        <div className="bg-ivy-bg rounded-3xl p-8 md:p-16">
          <div className="text-center mb-12">
            <span className="text-ivy-primary font-montserrat text-sm font-semibold uppercase tracking-widest mb-4 block">
              Khách Hàng Nói Gì
            </span>
            <h3 className="text-3xl font-playfair font-bold text-ivy-text">
              Câu Chuyện Từ <span className="text-ivy-gold">Khách Hàng</span>
            </h3>
          </div>

          <div className="max-w-4xl mx-auto relative">
            <div className="overflow-hidden">
              <div
                className="flex transition-transform duration-500 ease-in-out"
                style={{ transform: `translateX(-${currentSlide * 100}%)` }}
              >
                {testimonials.map((testimonial, index) => (
                  <div key={index} className="w-full flex-shrink-0 px-4">
                    <div className="bg-white p-8 md:p-12 rounded-2xl shadow-sm text-center">
                      <div className="flex justify-center gap-1 mb-6">
                        {[...Array(testimonial.rating)].map((_, i) => (
                          <Star key={i} className="w-5 h-5 text-yellow-400 fill-current" />
                        ))}
                      </div>
                      <p className="text-lg md:text-xl text-gray-600 font-playfair italic mb-8 leading-relaxed">
                        "{testimonial.content}"
                      </p>
                      <div>
                        <h4 className="text-lg font-bold text-ivy-text font-montserrat">{testimonial.name}</h4>
                        <p className="text-ivy-primary text-sm font-medium">{testimonial.role}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Controls */}
            <button
              onClick={prevSlide}
              className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 md:-translate-x-12 w-10 h-10 rounded-full bg-white shadow-md flex items-center justify-center text-gray-600 hover:text-ivy-primary hover:shadow-lg transition-all"
              aria-label="Previous testimonial"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              onClick={nextSlide}
              className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 md:translate-x-12 w-10 h-10 rounded-full bg-white shadow-md flex items-center justify-center text-gray-600 hover:text-ivy-primary hover:shadow-lg transition-all"
              aria-label="Next testimonial"
            >
              <ChevronRight className="w-6 h-6" />
            </button>

            {/* Dots */}
            <div className="flex justify-center gap-2 mt-8">
              {testimonials.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentSlide(index)}
                  className={`w-2.5 h-2.5 rounded-full transition-all ${currentSlide === index ? 'bg-ivy-primary w-8' : 'bg-gray-300 hover:bg-gray-400'
                    }`}
                  aria-label={`Go to slide ${index + 1}`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
