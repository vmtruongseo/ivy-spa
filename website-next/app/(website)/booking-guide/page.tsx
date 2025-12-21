import React from 'react';
import { Metadata } from 'next';
import { Calendar, Clock, User, CheckCircle, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BookingButton } from '../../../components/features/booking/BookingButton';
import { getPayloadClient } from '@/lib/payload';
import { RenderBlocks } from '@/modules/content/components/RenderBlocks';

export const metadata: Metadata = {
  title: 'Hướng Dẫn Đặt Lịch | IVY Beauty & Spa',
  description: 'Quy trình đặt lịch hẹn đơn giản và nhanh chóng tại IVY Beauty & Spa. Chỉ với 4 bước để trải nghiệm dịch vụ làm đẹp đẳng cấp.',
};

export default async function BookingGuidePage() {
  const payload = await getPayloadClient();

  // 1. Try to fetch Booking Guide Page from 'Pages' collection
  let cmsPage: any = null;
  try {
    const result = await payload.find({
      collection: 'pages',
      where: {
        slug: {
          equals: 'booking-guide',
        },
      },
      depth: 2,
    });
    if (result.docs.length > 0) {
      cmsPage = result.docs[0];
    }
  } catch (error) {
    console.error("Error fetching booking-guide page from Pages collection:", error);
  }

  // If we have a layout from CMS, use it
  if (cmsPage && cmsPage.layout && cmsPage.layout.length > 0) {
    return (
      <main className="min-h-screen bg-spa-body">
        <RenderBlocks layout={cmsPage.layout} />
      </main>
    );
  }

  // 2. Fallback to Hardcoded Logic
  const steps = [
    {
      id: 1,
      title: 'Chọn Dịch Vụ',
      description: 'Khám phá danh sách dịch vụ đa dạng của chúng tôi và chọn liệu trình phù hợp với nhu cầu của bạn. Bạn có thể xem chi tiết giá và thời gian thực hiện.',
      icon: <Calendar className="w-8 h-8 text-white" />,
      color: 'bg-spa-primary'
    },
    {
      id: 2,
      title: 'Chọn Thời Gian',
      description: 'Lựa chọn ngày và giờ thuận tiện nhất cho bạn. Hệ thống hiển thị các khung giờ còn trống theo thời gian thực để bạn dễ dàng sắp xếp.',
      icon: <Clock className="w-8 h-8 text-white" />,
      color: 'bg-spa-gold'
    },
    {
      id: 3,
      title: 'Thông Tin Liên Hệ',
      description: 'Điền thông tin cá nhân cơ bản (Họ tên, Số điện thoại) để chúng tôi có thể liên hệ và gửi xác nhận đặt lịch.',
      icon: <User className="w-8 h-8 text-white" />,
      color: 'bg-spa-primary'
    },
    {
      id: 4,
      title: 'Xác Nhận',
      description: 'Kiểm tra lại thông tin và hoàn tất đặt lịch. Bạn sẽ nhận được thông báo xác nhận qua tin nhắn hoặc email ngay lập tức.',
      icon: <CheckCircle className="w-8 h-8 text-white" />,
      color: 'bg-spa-gold'
    }
  ];

  return (
    <main className="min-h-screen bg-spa-body">
      {/* Hero Section */}
      <section className="relative py-20 bg-white overflow-hidden">
        <div className="container mx-auto px-4 text-center relative z-10">
          <h1 className="font-playfair text-4xl md:text-5xl lg:text-6xl font-bold text-spa-ink mb-6">
            Hướng Dẫn Đặt Lịch
          </h1>
          <p className="font-futura text-lg text-gray-600 max-w-2xl mx-auto mb-8">
            Trải nghiệm quy trình đặt lịch hẹn trực tuyến tiện lợi, nhanh chóng và chuyên nghiệp tại IVY Beauty & Spa.
          </p>
          <BookingButton className="bg-spa-primary hover:bg-spa-primary/90 text-white px-8 py-6 text-lg rounded-full shadow-lg hover:shadow-xl transition-all duration-300">
            Đặt Lịch Ngay
          </BookingButton>
        </div>
        
        {/* Decorative Background */}
        <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none">
          <div className="absolute -top-20 -left-20 w-96 h-96 bg-spa-primary rounded-full blur-3xl"></div>
          <div className="absolute top-40 right-0 w-72 h-72 bg-spa-gold rounded-full blur-3xl"></div>
        </div>
      </section>

      {/* Steps Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="relative">
              {/* Connecting Line */}
              <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gray-200 hidden md:block"></div>

              <div className="space-y-12">
                {steps.map((step, index) => (
                  <div key={step.id} className="relative flex flex-col md:flex-row gap-8 items-start group">
                    {/* Step Number/Icon */}
                    <div className={`
                      relative z-10 flex-shrink-0 w-16 h-16 rounded-full flex items-center justify-center shadow-lg
                      ${step.color} transition-transform duration-300 group-hover:scale-110
                    `}>
                      {step.icon}
                      <div className="absolute -top-2 -right-2 w-8 h-8 bg-white rounded-full flex items-center justify-center border-2 border-gray-100 font-bold text-spa-ink text-sm">
                        {step.id}
                      </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1 bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-300">
                      <h3 className="font-playfair text-2xl font-bold text-spa-ink mb-3">
                        {step.title}
                      </h3>
                      <p className="font-futura text-gray-600 leading-relaxed">
                        {step.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ / Support Section */}
      <section className="py-20 bg-white border-t border-gray-100">
        <div className="container mx-auto px-4 text-center">
          <h2 className="font-playfair text-3xl font-bold text-spa-ink mb-8">
            Bạn Cần Hỗ Trợ?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="p-6 rounded-xl bg-spa-body border border-gray-100">
              <h3 className="font-montserrat font-bold text-lg mb-2">Hotline</h3>
              <p className="text-spa-primary font-bold text-xl">1-800-IVY-SPA</p>
              <p className="text-sm text-gray-500 mt-2">Tư vấn 24/7</p>
            </div>
            <div className="p-6 rounded-xl bg-spa-body border border-gray-100">
              <h3 className="font-montserrat font-bold text-lg mb-2">Zalo / Messenger</h3>
              <p className="text-gray-600">Chat trực tiếp với tư vấn viên</p>
              <Button variant="outline" className="mt-4 border-spa-primary text-spa-primary hover:bg-spa-primary hover:text-white">
                Chat Ngay
              </Button>
            </div>
            <div className="p-6 rounded-xl bg-spa-body border border-gray-100">
              <h3 className="font-montserrat font-bold text-lg mb-2">Email</h3>
              <p className="text-gray-600">booking@ivyspa.com</p>
              <p className="text-sm text-gray-500 mt-2">Phản hồi trong 24h</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
