import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getPayloadClient } from '@/lib/payload';
import { PromotionDetail } from '@/modules/content/components/promotions/PromotionDetail';
import { Promotion } from '@/payload-types';

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const payload = await getPayloadClient();
  const { docs } = await payload.find({
    collection: 'promotions',
    where: {
      slug: {
        equals: slug,
      },
    },
  });

  const promotion = docs[0] as Promotion | undefined;

  if (!promotion) {
    return {
      title: 'Không tìm thấy khuyến mãi',
    };
  }

  return {
    title: `${promotion.title} | IVY Beauty & Spa`,
    description: promotion.description || undefined,
    openGraph: {
      title: promotion.title,
      description: promotion.description || undefined,
      images: typeof promotion.image === 'object' && promotion.image?.url ? [promotion.image.url] : [],
    },
  };
}

export default async function PromotionPage({ params }: PageProps) {
  const { slug } = await params;
  const payload = await getPayloadClient();
  
  const { docs } = await payload.find({
    collection: 'promotions',
    where: {
      slug: {
        equals: slug,
      },
    },
    depth: 2, // Fetch related services
  });

  const promotion = docs[0] as Promotion | undefined;

  if (!promotion) {
    notFound();
  }

  return <PromotionDetail promotion={promotion} />;
}
