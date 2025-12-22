import React from 'react';
import { Metadata } from 'next';
import { PricingTable } from '@/components/services/PricingTable';
import { PromotionsCarousel, PromotionItem } from '@/components/services/PromotionsCarousel';
import { PreFooterCTA } from '@/components/layout/PreFooterCTA';
import { Container } from '@/components/ui/container';
import { CheckCircle2 } from 'lucide-react';
import { getPayloadClient } from '@/lib/payload';
import { Service, ServiceCategory } from '@/types/service';
import { SERVICES, CATEGORIES } from '@/data/services';

// Helper to extract text from Lexical JSON (reused)
const extractTextFromLexical = (node: any): string => {
  if (!node) return '';
  if (typeof node === 'string') return node;
  if (node.text) return node.text;
  if (node.children && Array.isArray(node.children)) {
    return node.children.map(extractTextFromLexical).join('');
  }
  if (node.root && node.root.children) {
    return node.root.children.map(extractTextFromLexical).join('');
  }
  return '';
};

import { RenderBlocks } from '@/modules/content/components/RenderBlocks';

export const metadata: Metadata = {
  title: 'Bảng Giá Dịch Vụ | IVY Beauty & Spa',
  description: 'Bảng giá chi tiết các dịch vụ chăm sóc da, điều trị, phun xăm và spa tại IVY Beauty & Spa. Cam kết minh bạch, không phát sinh chi phí.',
};

export default async function PricingPage() {
  const payload = await getPayloadClient();

  // 1. Try to fetch Pricing Page from 'Pages' collection
  let cmsPage: any = null;
  try {
    const result = await payload.find({
      collection: 'pages',
      where: {
        slug: {
          equals: 'pricing',
        },
      },
      depth: 2,
    });
    if (result.docs.length > 0) {
      cmsPage = result.docs[0];
    }
  } catch (error) {
    console.error("Error fetching pricing page from Pages collection:", error);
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
  let services: Service[] = SERVICES;
  let categories: ServiceCategory[] = CATEGORIES;
  let promotions: PromotionItem[] = [];

  try {
    const [serviceDocsResult, categoryDocsResult, couponDocsResult, giftCardDocsResult] = await Promise.all([
      // Fetch Services
      payload.find({
        collection: 'services',
        depth: 2,
        limit: 100,
        locale: 'all',
        where: {
          isActive: {
            equals: true,
          },
        },
      }),
      // Fetch Categories (only service-type categories)
      payload.find({
        collection: 'categories',
        depth: 1,
        limit: 100,
        locale: 'all',
        sort: 'order',
        where: {
          or: [
            { type: { equals: 'service' } },
            { type: { equals: 'both' } },
            { type: { exists: false } },
          ],
        },
      }),
      // Fetch Active Coupons
      payload.find({
        collection: 'coupons',
        where: {
          isActive: { equals: true },
        },
        locale: 'all',
      }),
      // Fetch Gift Card Products
      payload.find({
        collection: 'products',
        where: {
          slug: { contains: 'gift-card' },
        },
        locale: 'all',
      }),
    ]);

    const serviceDocs = serviceDocsResult.docs;
    const categoryDocs = categoryDocsResult.docs;
    const couponDocs = couponDocsResult.docs;
    const giftCardDocs = giftCardDocsResult.docs;

    // Process Promotions
    const couponItems: PromotionItem[] = couponDocs.map((doc: any) => ({
      id: doc.id,
      type: 'coupon',
      title: doc.title?.vi || doc.title?.en || 'Ưu Đãi Đặc Biệt',
      description: doc.description?.vi || doc.description?.en || '',
      code: doc.code,
      value: doc.type === 'percentage' ? `${doc.value}%` : `${doc.value?.toLocaleString()}đ`,
      color: 'primary',
    }));

    const giftCardItems: PromotionItem[] = giftCardDocs.map((doc: any) => ({
      id: doc.id,
      type: 'gift-card',
      title: doc.name?.vi || doc.name?.en || 'Gift Card',
      description: doc.description?.vi || doc.description?.en || 'Món quà ý nghĩa cho người thân yêu.',
      link: `/products/${doc.slug}`,
      color: 'gold',
    }));

    promotions = [...couponItems, ...giftCardItems];

    // Fallback if no promotions found (Seed data simulation for display if DB empty)
    if (promotions.length === 0) {
      promotions = [
        {
          id: 'seed-1',
          type: 'coupon',
          title: 'Ưu Đãi Thành Viên Mới',
          description: 'Giảm ngay 20% cho lần trải nghiệm dịch vụ đầu tiên tại IVY Spa.',
          code: 'NEWMEMBER20',
          color: 'primary'
        },
        {
          id: 'seed-2',
          type: 'gift-card',
          title: 'Gift Card Quà Tặng',
          description: 'Tặng người thân yêu những phút giây thư giãn tuyệt vời nhất.',
          color: 'gold'
        }
      ];
    }

    if (categoryDocs.length > 0) {
      categories = categoryDocs.map((doc: any) => ({
        id: doc.id,
        slug: doc.slug || doc.id,
        name: doc.name,
        icon: doc.icon || 'spa',
        image: doc.imageUrl || '/images/placeholder-category.svg',
        description: doc.description || { vi: '', en: '' },
      }));
    }

    if (serviceDocs.length > 0) {
      services = serviceDocs.map((doc: any) => {
        const categoryId = typeof doc.category === 'object' ? doc.category?.id : doc.category;
        const categoryDoc = categoryDocs.find((c: any) => c.id === categoryId);
        const categoryImage = (categoryDoc?.image && typeof categoryDoc.image === 'object' ? categoryDoc.image.url : '') || '';

        // Ensure image is never empty
        const imageUrl = doc.image?.url || doc.imageUrl || categoryImage || '/images/placeholder-service.svg';

        return {
          id: doc.id,
          categoryId,
          name: doc.name,
          image: imageUrl || '/images/placeholder-service.svg',
          duration: doc.duration || 60,
          price: doc.price || 0,
          description: {
            vi: extractTextFromLexical(doc.description?.vi) || 'Mô tả dịch vụ đang cập nhật...',
            en: extractTextFromLexical(doc.description?.en) || 'Service description updating...',
          },
          slug: doc.slug,
          isFree: doc.isFree,
          isPopular: doc.isPopular,
          isBestSeller: doc.isBestSeller,
          isFirstTimeOnly: doc.isFirstTimeOnly,
          highlights: doc.highlights?.map((h: any) => ({
            icon: h.icon,
            text: h.text
          })),
          benefits: doc.benefits?.map((b: any) => ({
            icon: b.icon,
            title: b.title,
            description: b.description
          }))
        };
      });
    }
  } catch (error) {
    console.error('Failed to fetch data from Payload:', error);
  }

  return (
    <main className="min-h-screen bg-white pt-20">
      {/* Hero Section */}
      <section className="relative bg-ivy-primary/5 py-20 mb-12">
        <Container>
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <h1 className="text-4xl md:text-5xl font-bold font-playfair text-gray-900">
              Bảng Giá Dịch Vụ
            </h1>
            <p className="text-lg text-gray-600 font-futura leading-relaxed">
              Minh bạch, rõ ràng và cam kết không phát sinh chi phí. Chúng tôi mang đến chất lượng dịch vụ cao cấp với mức giá hợp lý nhất.
            </p>
          </div>
        </Container>
      </section>

      {/* Benefits */}
      <section className="pb-12">
        <Container>
          {/* Offers Section */}
          <PromotionsCarousel items={promotions} />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            {[
              "Cam kết không phát sinh chi phí",
              "Tư vấn & thăm khám miễn phí",
              "Bảo hành dịch vụ uy tín"
            ].map((benefit, idx) => (
              <div key={idx} className="flex items-center justify-center gap-3 p-4 bg-white rounded-xl border border-gray-100 shadow-sm">
                <CheckCircle2 className="w-5 h-5 text-ivy-primary" />
                <span className="font-medium text-ivy-ink">{benefit}</span>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Pricing Table */}
      <section className="pb-20">
        <Container>
          <PricingTable services={services} categories={categories} />
        </Container>
      </section>

      <PreFooterCTA />
    </main>
  );
}
