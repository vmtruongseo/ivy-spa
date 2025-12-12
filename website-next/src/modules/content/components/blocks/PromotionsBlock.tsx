import React from 'react';
import { Container } from '@/components/ui/container';
import { getPayloadClient } from '@/lib/payload';
import { PromotionsList } from '@/components/promotions/PromotionsList';
import { PromotionItem } from '@/components/promotions/PromotionCard';
import { Promotion } from '@/payload-types';
import { formatCurrency } from '@/lib/utils';

type PromotionsBlockProps = {
  title?: string;
  items?: (string | Promotion)[];
  layout?: 'grid' | 'carousel'; // Add layout prop support
};

export const PromotionsBlock = async (props: PromotionsBlockProps) => {
  const { title, items, layout = 'carousel' } = props;
  let promotions: Promotion[] = [];

  if (items && items.length > 0) {
    // Manual selection
    promotions = items.map(item => typeof item === 'object' ? item : null).filter(Boolean) as Promotion[];
  } else {
    // Auto fetch active promotions
    const payload = await getPayloadClient();
    const { docs } = await payload.find({
      collection: 'promotions',
      limit: 10,
      sort: '-createdAt',
      where: {
        endDate: {
          greater_than: new Date().toISOString(),
        },
      },
    });
    promotions = docs as Promotion[];
  }

  if (promotions.length === 0) return null;

  const mappedItems: PromotionItem[] = promotions.map(p => ({
    id: p.id,
    slug: p.slug || '',
    title: p.title,
    description: p.description || '',
    image: typeof p.image === 'object' ? p.image?.url || '' : '',
    discountValue: p.discountType === 'percentage' ? `${p.discountValue}%` : formatCurrency(p.discountValue),
    startDate: p.startDate,
    endDate: p.endDate,
    isExpired: new Date(p.endDate) < new Date(),
  }));

  return (
    <section className="py-20 bg-gray-50">
      <Container>
        {title && (
          <h2 className="text-3xl md:text-4xl font-playfair font-bold text-center mb-12">
            {title}
          </h2>
        )}
        <PromotionsList items={mappedItems} mode={layout} />
      </Container>
    </section>
  );
};
