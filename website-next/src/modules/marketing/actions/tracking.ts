import { createHash } from 'crypto'
import { getPayloadClient } from '@/lib/payload'
import { Order, Booking, Customer } from '@/payload-types'

/**
 * Normalizes and hashes PII data for Ad Platforms (SHA-256)
 */
export function hashPII(data: string): string {
  if (!data) return ''
  const normalized = data.trim().toLowerCase()
  return createHash('sha256').update(normalized).digest('hex')
}

interface TrackingEvent {
  eventName: string
  eventTime: number
  userData: {
    email?: string
    phone?: string
    firstName?: string
    lastName?: string
    externalId?: string
    clientIp?: string
    userAgent?: string
  }
  customData?: Record<string, any>
  eventId?: string
  eventSourceUrl?: string
}

export class TrackingService {
  
  private static async getSettings() {
    const payload = await getPayloadClient()
    return await payload.findGlobal({
      slug: 'integration-settings' as any,
    }) as any
  }

  /**
   * Track Purchase Event (Facebook Purchase / TikTok PlaceAnOrder)
   */
  static async trackPurchase(order: Order, reqInfo?: { ip?: string, userAgent?: string, url?: string }) {
    try {
      const settings = await TrackingService.getSettings()
      const customer = typeof order.customer === 'object' ? order.customer as Customer : null
      
      if (!customer) return

      const eventData: TrackingEvent = {
        eventName: 'Purchase',
        eventTime: Math.floor(Date.now() / 1000),
        userData: {
          email: customer.email ? hashPII(customer.email) : undefined,
          phone: customer.phone ? hashPII(customer.phone) : undefined,
          firstName: customer.fullName ? hashPII(customer.fullName.split(' ')[0]) : undefined,
          externalId: customer.id,
          clientIp: reqInfo?.ip,
          userAgent: reqInfo?.userAgent
        },
        customData: {
          currency: 'VND',
          value: order.total,
          order_id: order.id,
          content_ids: order.items?.map(i => typeof i.product === 'string' ? i.product : i.product?.id),
          content_type: 'product'
        },
        eventSourceUrl: reqInfo?.url
      }

      await Promise.all([
        TrackingService.sendToFacebook(eventData, settings),
        TrackingService.sendToTikTok(eventData, settings, 'PlaceAnOrder')
      ])

    } catch (error) {
      console.error('[Tracking] Error tracking purchase:', error)
    }
  }

  /**
   * Track Schedule Event (Booking Created)
   */
  static async trackSchedule(booking: Booking, reqInfo?: { ip?: string, userAgent?: string, url?: string }) {
    try {
      const settings = await TrackingService.getSettings()
      const customer = booking.customer
      
      if (!customer) return

      // Extract user ID if available
      let externalId: string | undefined
      if (typeof customer.user === 'string') {
        externalId = customer.user
      } else if (customer.user && typeof customer.user === 'object') {
        externalId = customer.user.id
      }

      const eventData: TrackingEvent = {
        eventName: 'Schedule',
        eventTime: Math.floor(Date.now() / 1000),
        userData: {
          email: customer.email ? hashPII(customer.email) : undefined,
          phone: customer.phone ? hashPII(customer.phone) : undefined,
          firstName: customer.name ? hashPII(customer.name.split(' ')[0]) : undefined,
          externalId: externalId,
          clientIp: reqInfo?.ip,
          userAgent: reqInfo?.userAgent
        },
        customData: {
          currency: 'VND',
          value: 0, // Bookings might not have value yet
          content_ids: booking.service?.map(s => typeof s === 'string' ? s : s.id) || [],
          content_type: 'product'
        },
        eventSourceUrl: reqInfo?.url
      }

      await Promise.all([
        TrackingService.sendToFacebook(eventData, settings),
        TrackingService.sendToTikTok(eventData, settings, 'Consult') // TikTok equivalent
      ])

    } catch (error) {
      console.error('[Tracking] Error tracking schedule:', error)
    }
  }

  // --- Private Senders ---

  private static async sendToFacebook(event: TrackingEvent, settings: any) {
    if (!settings.facebook?.pixelId || !settings.facebook?.accessToken) return

    const body = {
      data: [{
        event_name: event.eventName,
        event_time: event.eventTime,
        user_data: {
          em: event.userData.email ? [event.userData.email] : undefined,
          ph: event.userData.phone ? [event.userData.phone] : undefined,
          fn: event.userData.firstName ? [event.userData.firstName] : undefined,
          external_id: event.userData.externalId ? [event.userData.externalId] : undefined,
          client_ip_address: event.userData.clientIp,
          client_user_agent: event.userData.userAgent
        },
        custom_data: event.customData,
        event_source_url: event.eventSourceUrl,
        action_source: 'website'
      }],
      access_token: settings.facebook.accessToken
    }

    try {
      const res = await fetch(`https://graph.facebook.com/v18.0/${settings.facebook.pixelId}/events`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      })
      if (!res.ok) console.warn('[Tracking] FB CAPI Failed:', await res.text())
    } catch (e) {
      console.error('[Tracking] FB CAPI Error:', e)
    }
  }

  private static async sendToTikTok(event: TrackingEvent, settings: any, tiktokEventName: string) {
    if (!settings.tiktok?.pixelId || !settings.tiktok?.accessToken) return

    const body = {
      pixel_code: settings.tiktok.pixelId,
      event: tiktokEventName,
      event_time: event.eventTime,
      user: {
        email: event.userData.email,
        phone: event.userData.phone,
        external_id: event.userData.externalId,
        ip: event.userData.clientIp,
        user_agent: event.userData.userAgent
      },
      properties: {
        ...event.customData,
        url: event.eventSourceUrl
      }
    }

    try {
      const res = await fetch('https://business-api.tiktok.com/open_api/v1.3/event/track/', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Access-Token': settings.tiktok.accessToken
        },
        body: JSON.stringify(body)
      })
      if (!res.ok) console.warn('[Tracking] TikTok API Failed:', await res.text())
    } catch (e) {
      console.error('[Tracking] TikTok API Error:', e)
    }
  }
}
