import React from 'react';
import { Brain, FileText, Sparkles, HeartHandshake, ArrowDown } from 'lucide-react';

export function ServiceProcess() {
  const steps = [
    {
      number: "01",
      icon: Brain,
      title: "Tư Vấn & Phân Tích",
      description: "Chuyên gia tư vấn trực tiếp, phân tích tình trạng da/làm đẹp bằng AI Skin Analysis. Lắng nghe mong muốn, đánh giá chi tiết để đưa ra giải pháp phù hợp nhất.",
      features: ["Phân tích da miễn phí", "Tư vấn 1-1 với chuyên gia", "Đánh giá tình trạng chi tiết"]
    },
    {
      number: "02",
      icon: FileText,
      title: "Lập Phương Án",
      description: "Thiết kế liệu trình cá nhân hóa dựa trên kết quả phân tích. Giải thích rõ ràng từng bước, công nghệ sử dụng, thời gian và chi phí minh bạch.",
      features: ["Liệu trình tùy chỉnh riêng", "Báo giá chi tiết minh bạch", "Cam kết hiệu quả bằng văn bản"]
    },
    {
      number: "03",
      icon: Sparkles,
      title: "Thực Hiện Liệu Trình",
      description: "Tiến hành dịch vụ trong không gian vô trùng, thư giãn. Sử dụng công nghệ cao và sản phẩm chính hãng dưới sự thực hiện của kỹ thuật viên tay nghề cao.",
      features: ["Phòng điều trị riêng tư", "Dụng cụ vô trùng 100%", "Kỹ thuật viên >5 năm kinh nghiệm"]
    },
    {
      number: "04",
      icon: HeartHandshake,
      title: "Chăm Sóc Sau Liệu Trình",
      description: "Hướng dẫn chăm sóc tại nhà chi tiết. Theo dõi kết quả định kỳ và hỗ trợ giải đáp thắc mắc 24/7 để đảm bảo hiệu quả duy trì lâu dài.",
      features: ["Bộ hướng dẫn chăm sóc tại nhà", "Theo dõi kết quả định kỳ", "Hỗ trợ trực tuyến 24/7"]
    }
  ];

  return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="font-playfair text-3xl md:text-4xl font-bold text-spa-ink mb-4">
            Quy Trình Thực Hiện
          </h2>
          <p className="font-futura text-gray-600">
            Quy trình chuẩn y khoa, được kiểm soát chặt chẽ từng bước để đảm bảo an toàn và hiệu quả cao nhất
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          {steps.map((step, index) => (
            <div key={index} className="relative">
              <div className="flex flex-col md:flex-row gap-8 items-start relative z-10 bg-white p-6 rounded-sm border border-gray-100 hover:shadow-lg transition-shadow duration-300">
                {/* Number & Icon */}
                <div className="flex-shrink-0 flex flex-col items-center gap-4">
                  <div className="text-4xl font-playfair font-bold text-spa-primary/20">
                    {step.number}
                  </div>
                  <div className="w-16 h-16 rounded-full bg-spa-primary text-white flex items-center justify-center shadow-lg">
                    <step.icon className="w-8 h-8" />
                  </div>
                </div>

                {/* Content */}
                <div className="flex-1 pt-2">
                  <h3 className="font-playfair text-2xl font-bold text-spa-ink mb-3">
                    {step.title}
                  </h3>
                  <p className="font-futura text-gray-600 mb-4 leading-relaxed">
                    {step.description}
                  </p>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {step.features.map((feature, idx) => (
                      <li key={idx} className="flex items-center gap-2 text-sm text-gray-500 font-medium">
                        <span className="w-1.5 h-1.5 rounded-full bg-spa-primary"></span>
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Connector Line (except last item) */}
              {index < steps.length - 1 && (
                <div className="hidden md:flex justify-center py-4 relative z-0">
                  <div className="h-12 w-0.5 bg-gray-200"></div>
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white p-1 rounded-full border border-gray-200 text-gray-300">
                    <ArrowDown className="w-4 h-4" />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
