import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getPayloadClient } from '@/lib/payload';
import { BeautyJourneyDetail } from '@/modules/content/components/beauty-journey/BeautyJourneyDetail';

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const payload = await getPayloadClient();
  const { docs } = await payload.find({
    collection: 'beauty-journeys',
    where: {
      slug: {
        equals: slug,
      },
    },
  });

  if (!docs[0]) {
    return {
      title: 'Not Found',
    };
  }

  return {
    title: `${docs[0].title} | IVY Beauty & Spa`,
    description: docs[0].summary,
  };
}

export default async function BeautyJourneyPage({ params }: PageProps) {
  const { slug } = await params;
  const payload = await getPayloadClient();
  const { docs } = await payload.find({
    collection: 'beauty-journeys',
    where: {
      slug: {
        equals: slug,
      },
    },
    depth: 2,
  });

  if (!docs[0]) {
    notFound();
  }

  return <BeautyJourneyDetail journey={docs[0]} />;
}
