import React from 'react';
import { notFound } from 'next/navigation';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function CheckOutPage({ params }: PageProps) {
  const { id } = await params;

  if (!id) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="bg-white p-8 rounded-lg shadow-md max-w-md w-full">
        <h1 className="text-2xl font-bold text-center mb-4">Checkout</h1>
        <p className="text-center text-gray-600">Booking ID: {id}</p>
        <p className="text-center text-gray-500 mt-4">Checkout functionality coming soon.</p>
      </div>
    </div>
  );
}
