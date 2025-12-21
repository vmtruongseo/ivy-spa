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
import { RenderBlocks } from '@/modules/content/components/RenderBlocks';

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
  } else {
    discountDisplay = `${doc.value}k`; // Simplified currency
  }

  return {
    id: doc.id,
    title: { vi: doc.title || '', en: doc.title || '' },
    description: { vi: doc.description || '', en: doc.description || '' },
    discount: discountDisplay,
    validUntil: doc.endDate ? new Date(doc.endDate).toLocaleDateString('vi-VN') : 'Vĩnh viễn',
    image: typeof doc.image === 'object' ? doc.image?.url || '' : '',
    code: doc.code,
  };
};

export default async function PromotionsPage() {
  const payload = await getPayloadClient();

  // 1. Try to fetch Promotions Page from 'Pages' collection
  let cmsPage: any = null;
  try {
    const result = await payload.find({
      collection: 'pages',
      where: {
        slug: {
          equals: 'promotions',
        },
      },
      depth: 2,
    });
    if (result.docs.length > 0) {
      cmsPage = result.docs[0];
    }
  } catch (error) {
    console.error("Error fetching promotions page from Pages collection:", error);
  }

  // If we have a layout from CMS, use it
  if (cmsPage && cmsPage.layout && cmsPage.layout.length > 0) {
    return (
      <main className="min-h-screen">
        <RenderBlocks layout={cmsPage.layout} />
      </main>
    );
  }

  // Fallback to hardcoded logic
  let promotions: Promotion[] = DEFAULT_PROMOTIONS;

  try {
    const { docs } = await payload.find({
      collection: 'coupons',
      where: {
        isActive: {
          equals: true,
        },
      },
      limit: 100,
    });

    if (docs.length > 0) {
      promotions = docs.map(mapCouponToPromotion);
    }
  } catch (error) {
    console.error('Error fetching coupons:', error);
  }

  return (
    <main className="min-h-screen bg-white dark:bg-ivy-deep-black">
      {/* Hero Section */}
      <section className="relative py-20 bg-ivy-light-gray dark:bg-ivy-dark-gray overflow-hidden">
        <div className="container mx-auto px-6 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="font-playfair text-4xl md:text-5xl font-bold text-ivy-ink dark:text-white mb-6">
              Ưu Đãi & Khuyến Mãi
            </h1>
            <p className="font-futura text-lg text-gray-600 dark:text-gray-300">
              Cập nhật các chương trình khuyến mãi hấp dẫn nhất dành riêng cho bạn
            </p>
          </div>
        </div>
      </section>

      {/* Promotions Grid */}
      <section className="py-16">
        <Container>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {promotions.map((promo) => (
              <div key={promo.id} className="bg-white dark:bg-[#262929] rounded-2xl overflow-hidden shadow-lg border border-gray-100 dark:border-gray-800 hover:shadow-xl transition-shadow group">
                {/* Image */}
                <div className="relative h-48 overflow-hidden">
                  {promo.image ? (
                    <Image 
                      src={promo.image} 
                      alt={promo.title.vi} 
                      fill 
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full bg-ivy-primary/10 flex items-center justify-center">
                      <Gift className="w-12 h-12 text-ivy-primary" />
                    </div>
                  )}
                  <div className="absolute top-4 right-4 bg-red-500 text-white px-3 py-1 rounded-full font-bold text-sm shadow-md">
                    -{promo.discount}
                  </div>
                </div>

                {/* Content */}
                <div className="p-6">
                  <h3 className="font-playfair text-xl font-bold text-ivy-ink dark:text-white mb-2">
                    {promo.title.vi}
                  </h3>
                  <p className="font-futura text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
                    {promo.description.vi}
                  </p>
                  
                  <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400 mb-6">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      <span>HSD: {promo.validUntil}</span>
                    </div>
                    {promo.code && (
                      <div className="bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded text-xs font-mono">
                        CODE: {promo.code}
                      </div>
                    )}
                  </div>

                  <Button className="w-full bg-ivy-primary hover:bg-ivy-primary-hover text-white rounded-full">
                    Đặt Lịch Ngay
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* CTA */}
      <PreFooterCTA />
    </main>
  );
}
