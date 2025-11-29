import { NextResponse } from 'next/server';
import { getPayloadClient } from '@/lib/payload';
import { ensureCustomerExists } from '@/modules/crm/utils/ensureCustomerExists';

export async function GET() {
  try {
    console.log('--- STARTING CUSTOMER MIGRATION ---');
    const payload = await getPayloadClient();

    // 1. Migrate Users
    console.log('Fetching users...');
    const users = await payload.find({
      collection: 'users',
      limit: 1000,
    });
    console.log(`Found ${users.docs.length} users.`);

    let migratedUsers = 0;
    for (const user of users.docs) {
      if (user.phone) {
        await ensureCustomerExists(payload, {
          fullName: (user.name as string) || (user.email as string) || 'User',
          phone: user.phone as string,
          email: user.email as string,
          user: user.id,
        });
        migratedUsers++;
      }
    }
    console.log(`Migrated ${migratedUsers} users.`);

    // 2. Migrate Bookings
    console.log('Fetching bookings...');
    const bookings = await payload.find({
      collection: 'bookings',
      limit: 1000,
    });
    console.log(`Found ${bookings.docs.length} bookings.`);

    let migratedBookings = 0;
    for (const booking of bookings.docs) {
      if (booking.customer && booking.customer.phone) {
        await ensureCustomerExists(payload, {
          fullName: booking.customer.name,
          phone: booking.customer.phone,
          email: booking.customer.email || undefined,
          user: booking.customer.user as string,
        });
        migratedBookings++;
      }
    }
    console.log(`Migrated ${migratedBookings} bookings.`);

    // 3. Migrate Orders
    console.log('Fetching orders...');
    const orders = await payload.find({
      collection: 'orders',
      limit: 1000,
    });
    console.log(`Found ${orders.docs.length} orders.`);

    let migratedOrders = 0;
    for (const order of orders.docs) {
      // @ts-ignore
      if (order.customerInfo && order.customerInfo.phone) {
        await ensureCustomerExists(payload, {
          // @ts-ignore
          fullName: order.customerInfo.fullName,
          // @ts-ignore
          phone: order.customerInfo.phone,
          // @ts-ignore
          email: order.customerInfo.email,
          // @ts-ignore
          user: order.customerInfo.user as string,
        });
        migratedOrders++;
      }
    }
    console.log(`Migrated ${migratedOrders} orders.`);
    console.log('--- MIGRATION COMPLETE ---');

    return NextResponse.json({
      success: true,
      migratedUsers,
      migratedBookings,
      migratedOrders,
    });
  } catch (error) {
    console.error('Migration failed:', error);
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
  }
}
