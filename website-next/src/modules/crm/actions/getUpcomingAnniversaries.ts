"use server"

import { getPayloadClient } from "@/lib/payload"

export interface AnniversaryCustomer {
    id: string
    fullName: string
    phone: string
    email?: string
    dob: string
    daysUntil: number
    type: 'birthday' | 'anniversary'
}

export async function getUpcomingAnniversaries(days: number = 30): Promise<AnniversaryCustomer[]> {
    const payload = await getPayloadClient()
    
    // Fetch customers with DOB
    // Payload doesn't support complex date math in queries easily, so we might need to fetch and filter
    // Or use a more advanced query if possible. For now, fetch all with DOB.
    // Optimization: In a real large DB, we would need a better way (e.g. aggregation or stored field for next birthday)
    
    const customers = await payload.find({
        collection: 'customers',
        where: {
            dob: { exists: true }
        },
        limit: 1000, // Limit for now
    })

    const today = new Date()
    const upcoming: AnniversaryCustomer[] = []

    customers.docs.forEach((customer: any) => {
        if (!customer.dob) return

        const dob = new Date(customer.dob)
        const nextBirthday = new Date(today.getFullYear(), dob.getMonth(), dob.getDate())
        
        if (nextBirthday < today) {
            nextBirthday.setFullYear(today.getFullYear() + 1)
        }

        const diffTime = Math.abs(nextBirthday.getTime() - today.getTime())
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

        if (diffDays <= days) {
            upcoming.push({
                id: customer.id,
                fullName: customer.fullName,
                phone: customer.phone,
                email: customer.email,
                dob: customer.dob,
                daysUntil: diffDays,
                type: 'birthday'
            })
        }
    })

    return upcoming.sort((a, b) => a.daysUntil - b.daysUntil)
}
