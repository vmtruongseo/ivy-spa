import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import { ConsentFlow } from '@/modules/service-ops/components/Consent/ConsentFlow';
import { notFound } from 'next/navigation';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';

export default async function KioskConsentPage({ params }: { params: Promise<{ bookingId: string }> }) {
  const { bookingId } = await params;
  const payload = await getPayloadClient();
  
  let booking;
  try {
    booking = await payload.findByID({
      collection: 'bookings',
      id: bookingId,
      depth: 2,
    });
  } catch (error) {
    console.error('Error fetching booking:', error);
    return notFound();
  }

  if (!booking) return notFound();

  const customer = typeof booking.customer === 'object' ? booking.customer : { id: booking.customer };

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="mb-8 flex items-center justify-between">
        <Link href="/kiosk/checkin">
            <Button variant="ghost" className="pl-0 hover:pl-2 transition-all text-gray-500">
                <ChevronLeft className="w-4 h-4 mr-1" /> Back to Check-in
            </Button>
        </Link>
        <div className="text-right">
            <p className="text-sm text-gray-500 uppercase tracking-wider">Booking Ref</p>
            <p className="font-mono font-bold text-ivy-primary">#{booking.id.slice(-6).toUpperCase()}</p>
        </div>
      </div>

      <div className="bg-white/50 backdrop-blur-sm rounded-2xl p-8 shadow-xl border border-white/60">
        <ConsentFlow bookingId={bookingId} customer={customer} />
      </div>
    </div>
  );
}
