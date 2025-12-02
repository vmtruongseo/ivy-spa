import React from 'react';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getPayloadClient } from '@/lib/payload';
import { RenderBlocks } from '@/components/blocks/RenderBlocks';

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const payload = await getPayloadClient();
  
  const { docs } = await payload.find({
    collection: 'pages',
    where: {
      slug: {
        equals: slug,
      },
    },
    locale: 'all',
  });

  if (!docs.length) {
    return {
      title: 'Page Not Found',
    };
  }

  const page = docs[0];

  return {
    title: `${(page.title as any).vi} | IVY Beauty & Spa`,
    description: `IVY Beauty & Spa - ${(page.title as any).vi}`,
  };
}

export async function generateStaticParams() {
  const payload = await getPayloadClient();
  const { docs } = await payload.find({
    collection: 'pages',
    limit: 100,
  });

  return docs.map((doc) => ({
    slug: doc.slug,
  }));
}

export default async function DynamicPage({ params }: PageProps) {
  const { slug } = await params;
  const payload = await getPayloadClient();

  const { docs } = await payload.find({
    collection: 'pages',
    where: {
      slug: {
        equals: slug,
      },
    },
    locale: 'all',
  });

  if (!docs.length) {
    notFound();
  }

  const page = docs[0];

  return (
    <main className="min-h-screen bg-white pt-20">
      <RenderBlocks blocks={page.layout as any[]} />
    </main>
  );
}
