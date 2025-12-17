import { NextResponse } from 'next/server'
import { getPayloadClient } from '@/lib/payload'

export async function POST(req: Request) {
  try {
    const { bookingId, rating, comment } = await req.json()

    if (!bookingId || !rating) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const payload = await getPayloadClient()

    // 1. Create Survey Record
    await payload.create({
      collection: 'surveys',
      data: {
        booking: bookingId,
        rating,
        comments: comment,
        isInternalOnly: rating < 4, // Auto-mark low ratings as internal
      },
    })

    // 2. Handle 5-star ratings (Redirect to Google)
    if (rating === 5) {
      const marketingSettings = await payload.findGlobal({
        slug: 'marketing-settings',
      })

      // @ts-ignore - Dynamic field
      const googleUrl = marketingSettings?.Reviews?.googleReviewUrl || marketingSettings?.googleReviewUrl

      if (googleUrl) {
        return NextResponse.json({ success: true, redirectUrl: googleUrl })
      }
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Feedback Error:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
