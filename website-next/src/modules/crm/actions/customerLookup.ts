'use server'

import { getPayloadClient } from '@/lib/payload'
import { verifyCardByUid } from '@/modules/nfc/actions/cardActions'

export async function lookupCustomer(identifier: string, type: 'phone' | 'qr' | 'nfc') {
    const payload = await getPayloadClient()
    let customer: any = null

    try {
        if (type === 'nfc') {
            // 1. Verify Card
            const cardResult = await verifyCardByUid(identifier) // identifier is UID
            if (!cardResult.success || !cardResult.card) {
                return { success: false, error: cardResult.error || 'Invalid card' }
            }

            // 2. Get Customer from Card
            const card = cardResult.card
            if (typeof card.customer === 'object') {
                customer = card.customer
            } else if (card.customer) {
                // Fetch customer if it's just an ID
                const customerResult = await payload.findByID({
                    collection: 'customers',
                    id: card.customer as string
                })
                customer = customerResult
            }
        } else if (type === 'phone') {
            // Search by phone
            const result = await payload.find({
                collection: 'customers',
                where: {
                    phone: { equals: identifier }
                }
            })
            if (result.docs.length > 0) customer = result.docs[0]
        } else if (type === 'qr') {
            // Search by Booking ID or Phone
            // Assuming identifier might be a Booking ID
            try {
                const bookingResult = await payload.findByID({
                    collection: 'bookings',
                    id: identifier
                })
                if (bookingResult && typeof bookingResult.customer === 'object') {
                    customer = bookingResult.customer
                }
            } catch (e) {
                // Not a valid ID, try phone
                const result = await payload.find({
                    collection: 'customers',
                    where: {
                        phone: { equals: identifier }
                    }
                })
                if (result.docs.length > 0) customer = result.docs[0]
            }
        }

        if (!customer) {
            return { success: false, error: 'Customer not found' }
        }

        // 3. Get Active Bookings for Customer
        const today = new Date()
        today.setHours(0, 0, 0, 0)

        // Use phone number to find bookings since customer might be from a Booking group (no ID)
        // or a Customer document. Both have phone.
        const customerPhone = (customer as any).phone;

        if (!customerPhone) {
            return {
                success: true,
                customer,
                bookings: []
            }
        }

        const bookings = await payload.find({
            collection: 'bookings',
            where: {
                'customer.phone': { equals: customerPhone },
                status: { in: ['pending', 'confirmed'] },
                startTime: { greater_than_equal: today.toISOString() }
            },
            sort: 'startTime',
            depth: 2 // Populate service details
        })

        return {
            success: true,
            customer,
            bookings: bookings.docs
        }
    } catch (error: any) {
        console.error('Lookup Error:', error)
        return { success: false, error: error.message || 'Lookup failed' }
    }
}
