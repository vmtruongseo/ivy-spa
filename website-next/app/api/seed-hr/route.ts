import { getPayload } from 'payload'
import config from '@payload-config'
import { NextResponse } from 'next/server'

export async function GET() {
  const payload = await getPayload({ config })

  try {
    // 1. Get a staff member
    const staffQuery = await payload.find({
      collection: 'staff',
      limit: 1,
    })

    if (staffQuery.docs.length === 0) {
      return NextResponse.json({ error: 'No staff found. Please create a staff member first.' }, { status: 400 })
    }

    const staff = staffQuery.docs[0]
    const staffId = staff.id
    const staffEmail = staff.email

    if (!staffEmail) {
      return NextResponse.json({ error: 'Staff member has no email. Cannot link to User.' }, { status: 400 })
    }

    // 1.1 Find linked User
    const userQuery = await payload.find({
      collection: 'users',
      where: {
        email: { equals: staffEmail },
      },
      limit: 1,
    })

    let userId = null
    if (userQuery.docs.length > 0) {
      userId = userQuery.docs[0].id
    } else {
      // Create a dummy user if not exists (optional, but good for testing)
      // For now, let's just fail or skip attendance if no user
      console.warn(`No user found for email ${staffEmail}`)
    }

    // 1.2 Get a location
    const locationQuery = await payload.find({
      collection: 'locations',
      limit: 1,
    })
    
    const locationId = locationQuery.docs.length > 0 ? locationQuery.docs[0].id : null

    // 1.3 Get a payment method
    const paymentMethodQuery = await payload.find({
      collection: 'payment-methods',
      limit: 1,
    })
    let paymentMethodId = paymentMethodQuery.docs.length > 0 ? paymentMethodQuery.docs[0].id : null

    if (!paymentMethodId) {
        const newPaymentMethod = await payload.create({
            collection: 'payment-methods',
            data: {
                name: 'Cash',
                code: 'cash',
                type: 'offline',
                isActive: true,
            }
        })
        paymentMethodId = newPaymentMethod.id
    }

    // 2. Seed Attendance (Last 7 days) - REQUIRES USER ID
    const today = new Date()
    const attendanceDocs = []
    
    if (userId) {
      for (let i = 0; i < 7; i++) {
        const date = new Date(today)
        date.setDate(date.getDate() - i)
        const dateStr = date.toISOString().split('T')[0]

        // Check if exists
        const existing = await payload.find({
          collection: 'attendance',
          where: {
            and: [
              { staff: { equals: userId } }, // Use User ID
              { date: { equals: dateStr } },
            ],
          },
        })

        if (existing.docs.length === 0) {
          attendanceDocs.push(await payload.create({
            collection: 'attendance',
            data: {
              staff: userId, // Use User ID
              date: dateStr,
              checkInTime: new Date(`${dateStr}T09:00:00`).toISOString(),
              checkOutTime: new Date(`${dateStr}T17:00:00`).toISOString(),
              status: 'present',
            },
          }))
        }
      }
    } else {
      console.warn('Skipping Attendance seed: No User ID found for Staff')
    }

    // 3. Seed Shift Roster (Next 7 days) - Uses USER ID
    const rosterDocs = []
    if (userId) {
      for (let i = 0; i < 7; i++) {
        const date = new Date(today)
        date.setDate(date.getDate() + i)
        const dateStr = date.toISOString().split('T')[0]

        const existing = await payload.find({
          collection: 'rosters',
          where: {
            and: [
              { staff: { equals: userId } }, // Use User ID
              { date: { equals: dateStr } },
            ],
          },
        })

        if (existing.docs.length === 0 && locationId) {
          rosterDocs.push(await payload.create({
            collection: 'rosters',
            data: {
              staff: userId, // Use User ID
              location: locationId,
              date: dateStr,
              shift: 'morning', 
              status: 'scheduled',
            },
          }))
        }
      }
    }

    // 4. Seed Leave Requests - Uses USER ID
    const leaveDocs = []
    const leaveStart = new Date(today)
    leaveStart.setDate(leaveStart.getDate() + 10)
    const leaveEnd = new Date(leaveStart)
    leaveEnd.setDate(leaveEnd.getDate() + 2)

    if (userId) {
      const existingLeave = await payload.find({
        collection: 'leave-requests',
        where: {
          staff: { equals: userId }, // Use User ID
        },
      })

      if (existingLeave.docs.length === 0) {
        leaveDocs.push(await payload.create({
          collection: 'leave-requests',
          data: {
            staff: userId, // Use User ID
            type: 'annual',
            startDate: leaveStart.toISOString(),
            endDate: leaveEnd.toISOString(),
            reason: 'Vacation',
            status: 'pending',
          },
        }))
      }
    }

    // 4.5 Create a Dummy Order for Commissions/Tips
    let orderId = null
    if (locationId) {
      const serviceQuery = await payload.find({
        collection: 'services',
        limit: 1,
      })
      const serviceId = serviceQuery.docs.length > 0 ? serviceQuery.docs[0].id : null

      if (serviceId) {
        const order = await payload.create({
          collection: 'orders',
          data: {
            status: 'completed',
            location: locationId,
            paymentMethod: paymentMethodId,
            total: 500,
            customerInfo: {
              fullName: 'Seed Customer',
              phone: '0000000000',
              email: 'seed@example.com',
            },
            items: [
              {
                type: 'service',
                service: serviceId,
                quantity: 1,
                price: 500,
              }
            ],
          }
        })
        orderId = order.id
      }
    }

    // 5. Seed Commission Records - Uses STAFF ID
    const commissionDocs = []
    if (orderId) {
      for (let i = 0; i < 5; i++) {
        commissionDocs.push(await payload.create({
          collection: 'commission-records',
          data: {
            staff: staffId,
            order: orderId,
            orderItemIndex: 0,
            amount: 50 + i * 10,
            type: 'service',
            status: 'approved',
            payoutDate: new Date().toISOString(), // Added payoutDate
          },
        }))
      }
    }

    // 6. Seed Tip Records - Uses STAFF ID
    const tipDocs = []
    if (orderId) {
      for (let i = 0; i < 5; i++) {
        tipDocs.push(await payload.create({
          collection: 'tip-records',
          data: {
            staff: [staffId],
            order: orderId,
            amount: 20 + i * 5,
            method: 'digital',
            payoutStatus: 'held_by_spa',
            payoutDate: new Date().toISOString(), // Added payoutDate
          },
        }))
      }
    }

    return NextResponse.json({
      message: 'HR Data Seeded Successfully',
      stats: {
        attendance: attendanceDocs.length,
        rosters: rosterDocs.length,
        leave: leaveDocs.length,
        commissions: commissionDocs.length,
        tips: tipDocs.length,
        linkedUser: userId ? 'Found' : 'Not Found',
      },
    })

  } catch (error: any) {
    console.error('Seeding error:', error)
    return NextResponse.json({ error: error.message || 'Unknown error' }, { status: 500 })
  }
}
