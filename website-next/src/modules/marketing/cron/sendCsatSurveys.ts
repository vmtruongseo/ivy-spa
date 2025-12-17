import { Payload } from 'payload'

/**
 * Cron job to send CSAT surveys 1 hour after booking completion.
 * Run this every 15-30 minutes.
 */
export const sendCsatSurveys = async (payload: Payload) => {
  payload.logger.info('[CSAT] Checking for completed bookings to survey...')

  try {
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString()
    const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()

    // Find bookings completed between 1 and 2 hours ago, that haven't been sent a review request
    const bookings = await payload.find({
      collection: 'bookings',
      where: {
        and: [
          { status: { equals: 'completed' } },
          { endTime: { less_than_equal: oneHourAgo } },
          { endTime: { greater_than_equal: twoHoursAgo } }, // Don't spam old bookings if cron was down
          { reviewSent: { not_equals: true } }
        ]
      },
      limit: 50
    })

    if (bookings.docs.length === 0) {
      return
    }

    payload.logger.info(`[CSAT] Found ${bookings.docs.length} bookings to survey.`)

    for (const booking of bookings.docs) {
      try {
        // 1. Get Customer Info
        const customerName = booking.customer.name
        const customerPhone = booking.customer.phone
        
        if (!customerPhone) {
          payload.logger.warn(`[CSAT] Booking ${booking.id} has no customer phone. Skipping.`)
          continue
        }

        // 2. Send ZNS/SMS (Mock)
        // In real implementation, call Zalo ZNS API via NotificationService
        const surveyLink = `${process.env.NEXT_PUBLIC_SERVER_URL}/feedback/${booking.id}`
        const message = `Hi ${customerName}, thank you for visiting IVY Spa! How was your experience? Rate us here: ${surveyLink}`
        
        payload.logger.info(`[CSAT] Sending survey to ${customerPhone}: ${message}`)
        
        // await NotificationService.sendZNS(customerPhone, 'csat_template', { name: customerName, link: surveyLink })

        // 3. Update Booking
        await payload.update({
          collection: 'bookings',
          id: booking.id,
          data: {
            reviewSent: true
          }
        })

      } catch (error) {
        payload.logger.error(`[CSAT] Failed to send survey for booking ${booking.id}: ${error}`)
      }
    }

  } catch (error) {
    payload.logger.error(`[CSAT] Error: ${error}`)
  }
}
