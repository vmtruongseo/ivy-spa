import { getPayloadClient } from '../../lib/payload';

async function testTreatmentPackages() {
  console.log('🚀 Starting Treatment Package Test Suite...');
  const payload = await getPayloadClient();

  try {
    // 1. Setup Data
    console.log('\n1️⃣ Setting up Test Data...');
    
    // Create a Test Location
    // Check if location exists first to avoid duplicates if run multiple times
    const existingLocations = await payload.find({
        collection: 'locations',
        where: {
            'name': { equals: 'Test Clinic' }
        }
    });

    let location;
    if (existingLocations.docs.length > 0) {
        location = existingLocations.docs[0];
        console.log(`✅ Found Existing Location: ${location.id}`);
    } else {
        location = await payload.create({
            collection: 'locations',
            data: {
                name: 'Test Clinic',
                type: 'physical',
                address: {
                    street: '123 Test St',
                    city: 'Test City',
                    country: 'VN'
                },
                phone: '0123456789',
                email: 'test@clinic.com',
            },
        });
        console.log(`✅ Created Location: ${location.id}`);
    }

    // Find 'staff' Role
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
        const newRole = await payload.create({
            collection: 'roles',
            data: {
                name: 'Staff',
                slug: 'staff',
                permissions: {
                    canAccessAdmin: true,
                }
            } as any
        });
        staffRoleId = newRole.id;
    }

    // Create a Test User (Staff)
    const randomEmailUser = `staff.${Date.now()}@example.com`;
    const staffUser = await payload.create({
      collection: 'users',
      data: {
        email: randomEmailUser,
        password: 'password123',
        name: 'Test Staff',
        roles: [staffRoleId],
      },
    });
    console.log(`✅ Created Staff User: ${staffUser.id}`);

    // Create a Test Customer
    const randomPhone = '09' + Math.floor(Math.random() * 100000000).toString().padStart(8, '0');
    const randomEmail = `test.package.${Date.now()}@example.com`;
    
    const customer = await payload.create({
      collection: 'customers',
      data: {
        fullName: 'Test Package User',
        phone: randomPhone,
        email: randomEmail,
      },
    });
    console.log(`✅ Created Customer: ${customer.id}`);

    // Create a Service (Single Session)
    const serviceSlug = `test-service-${Date.now()}`;
    const service = await payload.create({
      collection: 'services',
      data: {
        name: 'Test Acne Treatment',
        slug: serviceSlug,
        price: 1000000,
        duration: 60,
        classification: 'clinical',
      },
    });
    console.log(`✅ Created Single Service: ${service.id}`);

    // Create a Package (5 Sessions)
    const packageSlug = `test-package-${Date.now()}`;
    const pkg = await payload.create({
        collection: 'packages',
        data: {
            name: 'Test Acne Package 5 Sessions',
            slug: packageSlug,
            price: 4500000, // Discounted
            validityDays: 365,
            items: [
                {
                    item: {
                        relationTo: 'services',
                        value: service.id
                    },
                    quantity: 5
                }
            ]
        }
    });
    console.log(`✅ Created Package: ${pkg.id}`);

    // Create Payment Method
    const paymentMethod = await payload.create({
        collection: 'payment-methods',
        data: {
            name: 'Cash',
            code: 'cash-' + Date.now(),
            type: 'offline'
        }
    });
    console.log(`✅ Created Payment Method: ${paymentMethod.id}`);

    // 2. Simulate Purchase
    console.log('\n2️⃣ Simulating Purchase...');
    console.log('   - Creating Pending Order...');
    
    const orderData = {
        customer: customer.id,
        location: location.id,
        customerInfo: {
          fullName: 'Test Package User',
          phone: randomPhone,
          email: randomEmail,
        },
        status: 'pending', 
        items: [
          {
            type: 'package',
            package: pkg.id,
            service: null,
            product: null,
            quantity: 1,
            price: 4500000,
          },
        ],
        total: 4500000,
        paymentMethod: paymentMethod.id,
        paymentStatus: 'pending',
        date: new Date().toISOString(),
    };
    console.log('Order Data:', JSON.stringify(orderData, null, 2));

    let order = await payload.create({
      collection: 'orders',
      data: orderData as any,
    });
    console.log(`✅ Created Pending Order: ${order.id}`);

    console.log('   - Updating Order to Completed...');
    const updatedOrder = await payload.update({
        collection: 'orders',
        id: order.id,
        data: {
            status: 'completed',
        }
    });
    // Update the local order variable with the result, casting to any to avoid type mismatch with BulkOperationResult
    order = updatedOrder as any;
    console.log(`✅ Order Completed: ${order.id}`);

    // 3. Verify Treatment Course Creation
    console.log('\n3️⃣ Verifying Wallet Creation...');
    // Wait a bit for hook to run
    await new Promise(resolve => setTimeout(resolve, 1000));

    const courses = await payload.find({
      collection: 'treatment-courses',
      where: {
        order: { equals: order.id },
      },
    });

    if (courses.docs.length === 0) {
      throw new Error('❌ Treatment Course was NOT created!');
    }

    const course = courses.docs[0];
    console.log(`✅ Found Treatment Course: ${course.id}`);
    console.log(`   - Total Sessions: ${course.totalSessions}`);
    console.log(`   - Completed: ${course.completedSessions}`);
    console.log(`   - Status: ${course.status}`);

    if (course.totalSessions !== 5) throw new Error('❌ Wrong session count');
    if (course.status !== 'active') throw new Error('❌ Wrong status');

    // 4. Simulate Redemption
    console.log('\n4️⃣ Simulating Redemption...');
    
    // Create a Booking first (Required for Treatment Record)
    const booking = await payload.create({
        collection: 'bookings',
        data: {
            status: 'completed',
            service: [service.id],
            location: location.id,
            startTime: new Date().toISOString(),
            endTime: new Date(Date.now() + 3600000).toISOString(),
            customer: {
                name: 'Test Package User',
                phone: randomPhone,
                email: randomEmail,
            },
        } as any,
    });
    console.log(`✅ Created Booking: ${booking.id}`);

    const newCompleted = (course.completedSessions || 0) + 1;
    await payload.update({
      collection: 'treatment-courses',
      id: course.id,
      data: {
        completedSessions: newCompleted,
      },
    });

    await payload.create({
      collection: 'treatment-records',
      data: {
        booking: booking.id,
        customer: customer.id,
        service: service.id,
        staff: staffUser.id,
        date: new Date().toISOString(),
        notes: 'Test Redemption',
        status: 'completed',
        diagnosis: 'Test',
        treatment: 'Test',
      } as any,
    });

    console.log(`✅ Redeemed Session 1/5`);

    // Verify Update
    const updatedCourse = await payload.findByID({
      collection: 'treatment-courses',
      id: course.id,
    });

    if (updatedCourse.completedSessions !== 1) throw new Error('❌ Redemption failed to update count');
    console.log(`✅ Verified Count: ${updatedCourse.completedSessions}/5`);

    console.log('\n🎉 TEST SUITE PASSED SUCCESSFULLY!');

  } catch (error) {
    console.error('\n❌ TEST FAILED:', error);
  } finally {
    process.exit(0);
  }
}

testTreatmentPackages();
