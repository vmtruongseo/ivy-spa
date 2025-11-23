import React from 'react';
import { notFound } from 'next/navigation';
import { CheckInCard } from '@/components/features/booking/CheckInCard';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function CheckInPage({ params }: PageProps) {
  const { id } = await params;

  if (!id) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <CheckInCard bookingId={id} />
    </div>
  );
}
