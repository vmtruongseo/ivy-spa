import React from 'react';
import { Metadata } from 'next';
import { PreFooterCTA } from '@/components/layout/PreFooterCTA';
import { Container } from '@/components/ui/container';
import { Button } from '@/components/ui/button';
import { Calendar, Clock, Gift } from 'lucide-react';
import Image from 'next/image';
import { getPayloadClient } from '@/lib/payload';
import { Promotion } from '@/types/promotion';
import { Coupon, MarketingTemplate, Media } from '@/payload-types';

export const metadata: Metadata = {
  title: 'Ưu Đãi & Khuyến Mãi | IVY Beauty & Spa',
  description: 'Cập nhật các chương trình khuyến mãi, ưu đãi đặc biệt và voucher giảm giá mới nhất tại IVY Beauty & Spa.',
};

const DEFAULT_PROMOTIONS: Promotion[] = [
  {
    id: "1",
    title: { vi: "Combo Chăm Sóc Da Mùa Hè", en: "Summer Skincare Combo" },
    description: { vi: "Giảm 30% cho liệu trình chăm sóc da chuyên sâu cấp ẩm và phục hồi da sau nắng.", en: "30% off for intensive moisturizing and sun recovery skincare treatment." },
    discount: "30%",
    validUntil: "30/06/2024",
    image: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=800&q=80",
    code: "SUMMER30"
  },
  {
    id: "2",
    title: { vi: "Ưu Đãi Khách Hàng Mới", en: "New Customer Offer" },
    description: { vi: "Tặng ngay voucher 500k cho lần đầu sử dụng dịch vụ tại IVY Beauty & Spa.", en: "Get a 500k voucher for the first service at IVY Beauty & Spa." },
    discount: "500k",
    validUntil: "31/12/2024",
    image: "https://images.unsplash.com/photo-1600334089648-b0d9d3028eb2?w=800&q=80",
    code: "NEWMEMBER"
  },
  {
    id: "3",
    title: { vi: "Đi 2 Tính Tiền 1", en: "Buy 1 Get 1 Free" },
    description: { vi: "Áp dụng cho dịch vụ triệt lông công nghệ cao khi đi cùng bạn bè.", en: "Applicable for high-tech hair removal service when going with friends." },
    discount: "50%",
    validUntil: "15/07/2024",
    image: "https://images.unsplash.com/photo-1560750588-73207b1ef5b8?w=800&q=80",
    code: "FRIENDSHIP"
  }
];

// Helper to map Payload Coupon to Promotion
const mapCouponToPromotion = (doc: Coupon): Promotion => {
  let discountDisplay = '';
  if (doc.type === 'percentage') {
    discountDisplay = `${doc.value}%`;
  } else if (doc.type === 'fixed') {
    discountDisplay = `${doc.value?.toLocaleString('vi-VN')}đ`;
  }

  let validUntilDisplay = '';
  if (doc.endDate) {
    const date = new Date(doc.endDate);
    validUntilDisplay = date.toLocaleDateString('vi-VN');
  }

  // Extract image from template
  let imageUrl = '';
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const presentation = (doc as any).presentation;
  
  if (presentation?.template && typeof presentation.template === 'object') {
    const template = presentation.template as MarketingTemplate;
    if (template.design?.backgroundImage && typeof template.design.backgroundImage === 'object') {
      imageUrl = (template.design.backgroundImage as Media).url || '';
    }
  }
  
  // Fallback image if no template image
  if (!imageUrl) {
    imageUrl = "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&q=80";
  }

  return {
    id: doc.id,
    title: {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      vi: (doc.title as any)?.vi || (doc.title as any)?.en || (typeof doc.title === 'string' ? doc.title : 'Ưu đãi đặc biệt'),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      en: (doc.title as any)?.en || (doc.title as any)?.vi || (typeof doc.title === 'string' ? doc.title : 'Special Offer')
    },
    description: {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      vi: (doc.description as any)?.vi || (doc.description as any)?.en || (typeof doc.description === 'string' ? doc.description : ''),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      en: (doc.description as any)?.en || (doc.description as any)?.vi || (typeof doc.description === 'string' ? doc.description : '')
    },
    discount: discountDisplay,
    validUntil: validUntilDisplay,
    image: imageUrl,
    code: doc.code
  };
};

export default async function PromotionsPage() {
  let promotions: Promotion[] = [];

  try {
    const payload = await getPayloadClient();
    
    // Fetch active coupons
    const { docs: coupons } = await payload.find({
      collection: 'coupons',
      where: {
        isActive: {
          equals: true
        },
        isPublic: {
          equals: true
        },
        // Optional: Filter by endDate > now
        // endDate: { greater_than: new Date().toISOString() }
      },
      depth: 2, // To get template and media
      sort: '-endDate'
    });

    if (coupons.length > 0) {
      promotions = coupons.map(mapCouponToPromotion);
    }
  } catch (e) {
    console.error("Failed to fetch coupons", e);
  }

  const displayPromotions = promotions.length > 0 ? promotions : DEFAULT_PROMOTIONS;

  return (
    <main className="min-h-screen bg-white pt-20">
      {/* Hero Section */}
      <section className="relative bg-ivy-primary/5 py-20 mb-12">
        <Container>
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <h1 className="text-4xl md:text-5xl font-bold font-playfair text-gray-900">
              Ưu Đãi & Khuyến Mãi
            </h1>
            <p className="text-lg text-gray-600 font-futura leading-relaxed">
              Cập nhật những chương trình ưu đãi hấp dẫn nhất dành riêng cho khách hàng của IVY Beauty & Spa.
            </p>
          </div>
        </Container>
      </section>

      {/* Promotions Grid */}
      <section className="pb-20">
        <Container>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {displayPromotions.map((promo) => (
              <div key={promo.id} className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 border border-gray-100">
                {/* Image */}
                <div className="relative h-64 overflow-hidden">
                  <Image
                    src={promo.image}
                    alt={promo.title.vi}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute top-4 right-4 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-bold shadow-md">
                    -{promo.discount}
                  </div>
                </div>

                {/* Content */}
                <div className="p-6">
                  <h3 className="font-playfair text-xl font-bold text-ivy-ink mb-3 group-hover:text-ivy-primary transition-colors">
                    {promo.title.vi}
                  </h3>
                  <p className="text-gray-600 font-futura text-sm mb-6 line-clamp-2">
                    {promo.description.vi}
                  </p>

                  <div className="space-y-3 border-t border-gray-100 pt-4">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center text-gray-500">
                        <Calendar className="w-4 h-4 mr-2" />
                        Hạn dùng:
                      </div>
                      <span className="font-bold text-ivy-ink">{promo.validUntil}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center text-gray-500">
                        <Gift className="w-4 h-4 mr-2" />
                        Mã ưu đãi:
                      </div>
                      <span className="font-mono font-bold text-ivy-primary bg-ivy-primary/10 px-2 py-0.5 rounded">
                        {promo.code}
                      </span>
                    </div>
                  </div>

                  <Button className="w-full mt-6 bg-ivy-primary hover:bg-ivy-primary/90 text-white">
                    Đặt Lịch Ngay
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <PreFooterCTA />
    </main>
  );
}
