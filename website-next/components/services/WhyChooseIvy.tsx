import React from 'react';
import { ShieldCheck, Cpu, Users, ThumbsUp } from 'lucide-react';

export function WhyChooseIvy() {
  const reasons = [
    {
      icon: ShieldCheck,
      title: "An Toàn Tuyệt Đối",
      description: "Chứng nhận ISO 9001:2015, đạt chuẩn an toàn y tế. Quy trình khử khuẩn nghiêm ngặt, sản phẩm có nguồn gốc rõ ràng."
    },
    {
      icon: Cpu,
      title: "Công Nghệ Hiện Đại",
      description: "Hệ thống máy móc luôn được nâng cấp mới nhất, có xuất xứ rõ ràng và đạt chứng nhận FDA, CE. Công nghệ Laser Pico, RF, IPL tiên tiến."
    },
    {
      icon: Users,
      title: "Chuyên Gia Giàu Kinh Nghiệm",
      description: "Đội ngũ 35+ chuyên viên được đào tạo bài bản tại Hàn Quốc. Chuyên gia hàng đầu với 10+ năm kinh nghiệm."
    },
    {
      icon: ThumbsUp,
      title: "Cam Kết Hiệu Quả",
      description: "Hoàn tiền 100% nếu không đạt hiệu quả như cam kết. Bảo hành dịch vụ trọn đời cho khách hàng thân thiết."
    }
  ];

  return (
    <section className="py-20 bg-ivy-primary-light/30" id="why-choose-us">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="font-playfair text-3xl md:text-4xl font-bold text-ivy-ink mb-4">
            Tại Sao 20.000+ Khách Hàng Tin Tưởng IVY?
          </h2>
          <p className="font-futura text-gray-600">
            Cam kết mang đến dịch vụ chất lượng cao với đội ngũ chuyên nghiệp và công nghệ hiện đại
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {reasons.map((reason, index) => (
            <div key={index} className="bg-white p-8 rounded-sm shadow-sm hover:shadow-md transition-shadow text-center group">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-ivy-primary/10 text-ivy-primary mb-6 group-hover:bg-ivy-primary group-hover:text-white transition-colors duration-300">
                <reason.icon className="w-8 h-8" />
              </div>
              <h3 className="font-playfair text-xl font-bold text-ivy-ink mb-3">
                {reason.title}
              </h3>
              <p className="font-futura text-sm text-gray-600 leading-relaxed">
                {reason.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
