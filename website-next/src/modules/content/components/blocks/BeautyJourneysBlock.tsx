import React from 'react';
import { Container } from '@/components/ui/container';
import { getPayloadClient } from '@/lib/payload';
import { BeautyJourneysGrid, JourneyItem } from '@/components/reviews/BeautyJourneysGrid';
import { BeautyJourney } from '@/payload-types';

type BeautyJourneysBlockProps = {
  heading?: string;
  subheading?: string;
  limit?: number;
};

export const BeautyJourneysBlock = async ({
  heading,
  subheading,
  limit = 6,
}: BeautyJourneysBlockProps) => {
  const payload = await getPayloadClient();
  
  const { docs: journeys } = await payload.find({
    collection: 'beauty-journeys',
    limit: limit,
    sort: '-createdAt',
    where: {
      isPublic: {
        equals: true,
      },
    },
  });

  const mappedJourneys: JourneyItem[] = journeys.map((journey: BeautyJourney) => ({
    id: journey.id,
    slug: journey.slug || '',
    customerName: typeof journey.customer === 'object' ? journey.customer?.fullName || 'Khách hàng' : 'Khách hàng',
    title: journey.title,
    image: typeof journey.beforeImage === 'object' ? journey.beforeImage?.url : '/images/placeholder-journey.jpg',
    duration: journey.duration || '',
    result: journey.keyResults?.[0]?.result || 'Kết quả ấn tượng',
  }));

  return (
    <section className="py-20 bg-background">
      <Container>
        <div className="text-center mb-12">
          <h2 className="font-playfair text-3xl md:text-4xl font-bold mb-4">
            {heading || 'Hành Trình Làm Đẹp'}
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            {subheading || 'Theo dõi quá trình thay đổi ngoạn mục của khách hàng'}
          </p>
        </div>
        
        <BeautyJourneysGrid items={mappedJourneys} />
      </Container>
    </section>
  );
};
