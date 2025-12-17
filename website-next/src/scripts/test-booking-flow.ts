import { getPayload } from 'payload'
import config from '../../payload.config'

async function testBookingFlow() {
  const payload = await getPayload({ config })

  console.log('🧪 Starting Booking Flow Test...')

  try {
    // 1. Get a Service
    const services = await payload.find({
      collection: 'services',
      limit: 1,
    })

    if (services.totalDocs === 0) {
      throw new Error('No services found. Cannot test booking.')
    }
    const service = services.docs[0]
    console.log(`✅ Step 1: Found Service "${(service.name as any)?.vi || service.id}"`)

    // 2. Get a Location
    const locations = await payload.find({
      collection: 'locations',
      limit: 1,
    })

    if (locations.totalDocs === 0) {
      throw new Error('No locations found. Cannot test booking.')
    }
    const location = locations.docs[0]
    console.log(`✅ Step 2: Found Location "${location.name}"`)

    // 3. Get a Customer (or create one)
    let customerId
    const customers = await payload.find({
      collection: 'customers',
      limit: 1,
    })

    if (customers.totalDocs > 0) {
      customerId = customers.docs[0].id
      console.log(`✅ Step 3: Found Existing Customer "${customers.docs[0].fullName}"`)
    } else {
      const newCustomer = await payload.create({
        collection: 'customers',
        data: {
          fullName: 'Test Customer',
          phone: '0901234567',
          email: 'test@example.com',
        },
      })
      customerId = newCustomer.id
      console.log(`✅ Step 3: Created Test Customer "${newCustomer.fullName}"`)
    }

    // 4. Create a Booking
    const bookingDate = new Date()
    bookingDate.setDate(bookingDate.getDate() + 1) // Tomorrow
    bookingDate.setHours(10, 0, 0, 0)

    const endTime = new Date(bookingDate)
    endTime.setHours(11, 0, 0, 0) // 1 Hour duration

    // Note: Bookings collection uses a 'customer' group, not a direct relationship to 'customers' collection
    // This allows guest bookings.
    const booking = await payload.create({
      collection: 'bookings',
      data: {
        customer: {
            name: 'Test Customer',
            phone: '0901234567',
            email: 'test@example.com',
        },
        service: [service.id], // hasMany: true
        location: location.id,
        startTime: bookingDate.toISOString(),
        endTime: endTime.toISOString(),
        status: 'pending',
        clientNote: 'Automated Test Booking',
      },
    })

    console.log(`✅ Step 4: Created Booking ID: ${booking.id}`)
    console.log(`   - Date: ${booking.startTime}`)
    console.log(`   - Status: ${booking.status}`)

    // 5. Verify Booking Exists
    const verifyBooking = await payload.findByID({
      collection: 'bookings',
      id: booking.id,
    })

    if (verifyBooking) {
      console.log('✅ Step 5: Verification Successful - Booking retrieved from DB.')
    } else {
      throw new Error('Booking created but could not be retrieved.')
    }

    console.log('\n🎉 Booking Flow Test PASSED!')
    process.exit(0)

  } catch (error) {
    console.error('\n❌ Booking Flow Test FAILED:', error)
    process.exit(1)
  }
}

testBookingFlow()
