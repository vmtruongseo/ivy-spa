import { Payload } from 'payload'
import { getPayloadClient } from '@/lib/payload'

/**
 * Checks daily capacity and triggers "Flash Sale" ads if utilization is low.
 * Run this cron job every evening (e.g., 8 PM) for the next day.
 */
export const checkCapacityAndTriggerAds = async (payload: Payload) => {
  payload.logger.info('[Campaign Trigger] Checking capacity for tomorrow...')

  try {
    // 1. Calculate Capacity for Tomorrow
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    tomorrow.setHours(0, 0, 0, 0)
    
    const endOfTomorrow = new Date(tomorrow)
    endOfTomorrow.setHours(23, 59, 59, 999)

    // Fetch Active Staff
    const staffDocs = await payload.find({
      collection: 'staff',
      where: {
        status: { equals: 'active' },
      },
      limit: 100,
    })
    
    const activeStaffCount = staffDocs.totalDocs
    const dailyCapacityHours = activeStaffCount * 8 // Assume 8 hours per staff
    
    if (dailyCapacityHours === 0) {
      payload.logger.info('[Campaign Trigger] No active staff. Skipping.')
      return
    }

    // Fetch Bookings for Tomorrow
    const bookings = await payload.find({
      collection: 'bookings',
      where: {
        and: [
          { startTime: { greater_than_equal: tomorrow.toISOString() } },
          { startTime: { less_than_equal: endOfTomorrow.toISOString() } },
          { status: { not_in: ['cancelled', 'no-show'] } }
        ]
      },
      limit: 1000,
    })

    // Calculate Booked Hours
    let bookedMinutes = 0
    for (const booking of bookings.docs) {
      const start = new Date(booking.startTime).getTime()
      const end = new Date(booking.endTime).getTime()
      bookedMinutes += (end - start) / (1000 * 60)
    }

    const bookedHours = bookedMinutes / 60
    const utilization = (bookedHours / dailyCapacityHours) * 100

    payload.logger.info(`[Campaign Trigger] Utilization for ${tomorrow.toDateString()}: ${utilization.toFixed(2)}% (${bookedHours}/${dailyCapacityHours} hours)`)

    // 2. Trigger Action if Low Capacity (< 40%)
    if (utilization < 40) {
      await triggerFlashSaleAd(payload)
    }

  } catch (error) {
    payload.logger.error(`[Campaign Trigger] Error: ${error}`)
  }
}

/**
 * Activates a specific Ad Set on Facebook
 */
async function triggerFlashSaleAd(payload: Payload) {
  const settings = await payload.findGlobal({
    slug: 'marketing-settings' as any,
  }) as any

  if (!settings.facebook?.enabled || !settings.facebook.flashSaleAdSetId) {
    payload.logger.warn('[Campaign Trigger] Facebook Flash Sale Ad Set ID not configured.')
    return
  }

  payload.logger.info(`[Campaign Trigger] Low capacity detected! Activating Flash Sale Ad Set: ${settings.facebook.flashSaleAdSetId}`)

  // Call Facebook Marketing API to set status = ACTIVE
  // POST /v18.0/{ad_set_id} body: { status: 'ACTIVE', access_token: ... }
  
  try {
    const url = `https://graph.facebook.com/v18.0/${settings.facebook.flashSaleAdSetId}`
    const body = {
      status: 'ACTIVE',
      access_token: settings.facebook.accessToken
    }

    // Mock Call
    // const response = await fetch(url, { method: 'POST', body: JSON.stringify(body) ... })
    
    payload.logger.info('[Campaign Trigger] (Mock) Ad Set Activated Successfully.')

  } catch (error) {
    payload.logger.error(`[Campaign Trigger] Failed to activate ad set: ${error}`)
  }
}
