import { Payload } from 'payload'

export async function checkCapacityAndTriggerAds(payload: Payload) {
  console.log('Running Ad Tech Trigger Check...')

  try {
    // 1. Calculate Tomorrow's Capacity
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    tomorrow.setHours(0, 0, 0, 0)
    
    const endOfTomorrow = new Date(tomorrow)
    endOfTomorrow.setHours(23, 59, 59, 999)

    // Get all active staff
    const staff = await payload.find({
      collection: 'staff',
      where: {
        isActive: { equals: true },
      },
      pagination: false,
    })

    // Assume 8 hours per staff member for simplicity (or fetch rosters)
    const totalSlots = staff.docs.length * 8 

    // 2. Count Bookings for Tomorrow
    const bookings = await payload.find({
      collection: 'bookings',
      where: {
        startTime: {
          greater_than_equal: tomorrow.toISOString(),
          less_than_equal: endOfTomorrow.toISOString(),
        },
        status: {
          in: ['confirmed', 'checked-in'],
        },
      },
      pagination: false,
    })

    const bookedSlots = bookings.docs.length // Assuming 1 booking = 1 slot (approx)

    const occupancyRate = totalSlots > 0 ? bookedSlots / totalSlots : 1

    console.log(`Tomorrow's Occupancy: ${(occupancyRate * 100).toFixed(1)}% (${bookedSlots}/${totalSlots})`)

    // 3. Trigger Ads if Occupancy < 40%
    if (occupancyRate < 0.4) {
      console.log('Occupancy low! Triggering Flash Sale Ads...')
      
      // Fetch Marketing Settings for Ad Account info
      const settings = await payload.findGlobal({
        slug: 'marketing-settings',
      })

      // @ts-ignore
      const facebookSettings = settings?.Tracking?.facebook

      if (facebookSettings?.enabled && facebookSettings?.adAccountId) {
        // TODO: Call Facebook Marketing API to enable "Flash Sale" Ad Set
        // await enableAdSet(facebookSettings.adAccountId, 'FLASH_SALE_CAMPAIGN_ID')
        console.log(`[MOCK] Enabled Flash Sale Ads for Account ${facebookSettings.adAccountId}`)
      }
    } else {
      console.log('Occupancy healthy. No ads triggered.')
    }

  } catch (error) {
    console.error('Error in checkCapacityAndTriggerAds:', error)
  }
}
