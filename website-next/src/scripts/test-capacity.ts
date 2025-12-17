import dotenv from 'dotenv';
import path from 'path';

// Load .env.local first (Next.js priority)
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });
dotenv.config(); // Load .env as fallback

import { getPayloadClient } from '../../lib/payload';
import { checkStaffAvailability } from '../modules/service-ops/utils/capacity';

async function testCapacityLogic() {
  console.log('Starting Capacity Logic Test...');
  const payload = await getPayloadClient();

  try {
    // 0. Get a valid Location
    const locations = await payload.find({ collection: 'locations', limit: 1 });
    if (locations.docs.length === 0) {
        console.error('No locations found. Please seed locations first.');
        return;
    }
    const locationId = locations.docs[0].id;

    // 0.5 Get 'staff' role
    const roles = await payload.find({
        collection: 'roles',
        where: {
            slug: { equals: 'staff' }
        }
    });
    let staffRoleId;
    if (roles.docs.length > 0) {
        staffRoleId = roles.docs[0].id;
    } else {
        console.log("Role 'staff' not found. Creating it...");
        const newRole = await payload.create({
            collection: 'roles',
            data: {
                name: 'Staff',
                slug: 'staff',
                description: 'Standard staff role',
            }
        });
        staffRoleId = newRole.id;
    }

    // 1. Create Test User (Staff)
    console.log('Creating Test User...');
    const email = `test-staff-${Date.now()}@ivyspa.com`;
    const user = await payload.create({
      collection: 'users',
      data: {
        email: email,
        password: 'password123',
        name: 'Test Staff Capacity',
        roles: [staffRoleId],
        staffConfig: {
          maxConcurrentCustomers: 2,
          efficiencyRating: 1.0,
        },
      },
    });
    console.log('User Created:', user.id);
    console.log('User Data:', JSON.stringify(user, null, 2));

    // 2. Create Staff Profile
    const staff = await payload.create({
      collection: 'staff',
      data: {
        name: 'Test Staff Capacity',
        user: user.id,
        status: 'active',
        email: email,
        roles: [staffRoleId],
      },
    });
    console.log('Staff Profile Created:', staff.id);

    // 3. Create Test Services
    console.log('Creating Test Services...');
    const timestamp = Date.now();
    const serviceHalf = await payload.create({
      collection: 'services',
      data: {
        name: 'Half Service',
        slug: `half-service-test-${timestamp}`,
        classification: 'wellness',
        duration: 60,
        price: 100,
        capacityConfig: {
          cost: 0.5,
          allowOverlap: true,
        },
      },
      draft: false,
    });
    const serviceFull = await payload.create({
      collection: 'services',
      data: {
        name: 'Full Service',
        slug: `full-service-test-${timestamp}`,
        classification: 'wellness',
        duration: 60,
        price: 200,
        capacityConfig: {
          cost: 1.0,
          allowOverlap: false,
        },
      },
      draft: false,
    });
    console.log('Services Created:', serviceHalf.id, serviceFull.id);

    // 4. Test Case 1: Empty Schedule (Should be available)
    const now = new Date();
    const oneHourLater = new Date(now.getTime() + 60 * 60 * 1000);
    
    console.log('Test Case 1: Empty Schedule');
    const result1 = await checkStaffAvailability(payload, staff.id, now, oneHourLater, 0.5);
    console.log('Result 1:', result1.available ? 'PASS' : 'FAIL', result1);

    // 5. Test Case 2: Add 1 Booking (Cost 0.5) -> Load 0.5
    console.log('Creating Booking 1 (Cost 0.5)...');
    await payload.create({
      collection: 'bookings',
      data: {
        customer: { name: 'Test Customer', phone: '0000000000' },
        service: [serviceHalf.id],
        staff: staff.id,
        startTime: now.toISOString(),
        endTime: oneHourLater.toISOString(),
        status: 'confirmed',
        location: locationId,
      },
    });
    
    // 6. Test Case 3: Check Availability (Should be available for another 1.0, since max is 2. Current 0.5 + 1.0 = 1.5 <= 2)
    console.log('Test Case 3: Check Availability with 0.5 Load');
    const result3 = await checkStaffAvailability(payload, staff.id, now, oneHourLater, 1.0);
    console.log('Result 3:', result3.available ? 'PASS' : 'FAIL', result3);

    // 7. Test Case 4: Add another Booking (Cost 1.0) -> Load 1.5
    console.log('Creating Booking 2 (Cost 1.0)...');
    await payload.create({
      collection: 'bookings',
      data: {
        customer: { name: 'Test Customer 2', phone: '0000000001' },
        service: [serviceFull.id],
        staff: staff.id,
        startTime: now.toISOString(),
        endTime: oneHourLater.toISOString(),
        status: 'confirmed',
        location: locationId,
      },
    });

    // 8. Test Case 5: Check Availability (Should be available for 0.5? Current 1.5 + 0.5 = 2.0 <= 2. YES)
    console.log('Test Case 5: Check Availability with 1.5 Load (Add 0.5)');
    const result5 = await checkStaffAvailability(payload, staff.id, now, oneHourLater, 0.5);
    console.log('Result 5:', result5.available ? 'PASS' : 'FAIL', result5);

    // 9. Test Case 6: Check Availability (Should FAIL for 0.6? Current 1.5 + 0.6 = 2.1 > 2. NO)
    console.log('Test Case 6: Check Availability with 1.5 Load (Add 0.6)');
    const result6 = await checkStaffAvailability(payload, staff.id, now, oneHourLater, 0.6);
    console.log('Result 6:', !result6.available ? 'PASS' : 'FAIL', result6);

    console.log('Test Complete.');
    process.exit(0);

  } catch (error) {
    console.error('Test Failed:', error);
    process.exit(1);
  }
}

testCapacityLogic();
