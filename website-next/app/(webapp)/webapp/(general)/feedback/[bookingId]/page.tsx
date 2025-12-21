import { getPayloadClient } from '@/lib/payload'
import { notFound } from 'next/navigation'
import { FeedbackForm } from './FeedbackFormClient'

export default async function FeedbackPage({ params }: { params: Promise<{ bookingId: string }> }) {
  const { bookingId } = await params;
  const payload = await getPayloadClient()

  // Fetch Booking
  const booking = await payload.findByID({
    collection: 'bookings',
    id: bookingId,
  })

  if (!booking) {
    notFound()
  }

  // Check if already reviewed
  const existingSurvey = await payload.find({
    collection: 'surveys',
    where: {
      booking: { equals: bookingId }
    }
  })

  if (existingSurvey.docs.length > 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-ivy-bg p-4">
        <div className="bg-white p-8 rounded-xl shadow-lg text-center max-w-md w-full">
          <h1 className="text-2xl font-playfair text-ivy-primary mb-4">Thank You!</h1>
          <p className="text-gray-600">You have already submitted feedback for this visit.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-ivy-bg py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md mx-auto bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="bg-ivy-primary p-6 text-center">
          <h1 className="text-2xl font-playfair text-white">How was your experience?</h1>
          <p className="text-white/80 mt-2">
            {new Date(booking.startTime).toLocaleDateString()} at IVY Spa
          </p>
        </div>

        <div className="p-6">
          <FeedbackForm bookingId={bookingId} />
        </div>
      </div>
    </div>
  )
}
