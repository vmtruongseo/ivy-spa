import { NextRequest, NextResponse } from 'next/server';
import { getPayloadClient } from '@/lib/payload';

export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const startDateParam = searchParams.get('startDate');
        const endDateParam = searchParams.get('endDate');
        
        const startDate = startDateParam ? new Date(startDateParam) : new Date();
        startDate.setHours(0, 0, 0, 0);
        
        const endDate = endDateParam ? new Date(endDateParam) : new Date();
        endDate.setHours(23, 59, 59, 999);

        const payload = await getPayloadClient();

        // Fetch Orders
        const { docs: orders } = await payload.find({
            collection: 'orders',
            where: {
                and: [
                    { createdAt: { greater_than_equal: startDate.toISOString() } },
                    { createdAt: { less_than_equal: endDate.toISOString() } },
                    { status: { equals: 'completed' } }
                ]
            },
            depth: 1,
            limit: 5000,
        });

        // Fetch Bookings
        const { docs: bookings } = await payload.find({
            collection: 'bookings',
            where: {
                and: [
                    { startTime: { greater_than_equal: startDate.toISOString() } },
                    { startTime: { less_than_equal: endDate.toISOString() } },
                    { status: { not_equals: 'cancelled' } }
                ]
            },
            depth: 1,
            limit: 5000,
        });

        const staffStats: Record<string, { 
            id: string;
            name: string; 
            bookingsCount: number; 
            revenue: number; 
            commission: number;
            servicesPerformed: number;
        }> = {};

        // Process Bookings
        bookings.forEach((booking: any) => {
            if (booking.staff) {
                const staffId = typeof booking.staff === 'string' ? booking.staff : booking.staff.id;
                const staffName = typeof booking.staff === 'string' ? 'Unknown' : booking.staff.name;

                if (!staffStats[staffId]) {
                    staffStats[staffId] = { 
                        id: staffId,
                        name: staffName, 
                        bookingsCount: 0, 
                        revenue: 0, 
                        commission: 0,
                        servicesPerformed: 0
                    };
                }

                staffStats[staffId].bookingsCount += 1;
            }
        });

        // Process Orders (Revenue & Commission)
        orders.forEach((order: any) => {
            // 1. Check for direct staff assignment in items (more accurate)
            if (order.items) {
                order.items.forEach((item: any) => {
                    if (item.staff) {
                        const staffId = typeof item.staff === 'string' ? item.staff : item.staff.id;
                        const staffName = typeof item.staff === 'string' ? 'Unknown' : item.staff.name;
                        
                        if (!staffStats[staffId]) {
                            staffStats[staffId] = { 
                                id: staffId,
                                name: staffName, 
                                bookingsCount: 0, 
                                revenue: 0, 
                                commission: 0,
                                servicesPerformed: 0
                            };
                        }

                        const itemTotal = (item.price || 0) * (item.quantity || 1);
                        staffStats[staffId].revenue += itemTotal;
                        staffStats[staffId].servicesPerformed += (item.quantity || 1);
                        
                        // Mock Commission: 10% for Services, 5% for Products
                        const rate = item.type === 'service' ? 0.10 : 0.05;
                        staffStats[staffId].commission += itemTotal * rate;
                    }
                });
            }

            // 2. Fallback: Attribute to booking staff if no item staff
            // (This logic might double count if we are not careful, but assuming item.staff is preferred)
            // For simplicity, we only use item.staff if available. 
            // If item.staff is missing, we could check order.booking.staff, but let's stick to item level for precision if possible.
            // However, the POS might not always set item.staff.
            // Let's add a fallback logic: if item has no staff, but order has booking with staff, use that.
            
            if (order.booking && order.items) {
                 // We need to fetch booking details if not populated, but depth=1 should have it if it's a direct relation.
                 // Actually order.booking is a relationship.
                 const booking = bookings.find(b => b.id === (typeof order.booking === 'string' ? order.booking : order.booking.id));
                 
                 if (booking && booking.staff) {
                    const staffId = typeof booking.staff === 'string' ? booking.staff : booking.staff.id;
                    const staffName = typeof booking.staff === 'string' ? 'Unknown' : booking.staff.name;

                    if (!staffStats[staffId]) {
                         staffStats[staffId] = { 
                            id: staffId,
                            name: staffName, 
                            bookingsCount: 0, 
                            revenue: 0, 
                            commission: 0,
                            servicesPerformed: 0
                        };
                    }

                    // Only attribute items that didn't have specific staff
                    order.items.forEach((item: any) => {
                        if (!item.staff) {
                            const itemTotal = (item.price || 0) * (item.quantity || 1);
                            staffStats[staffId].revenue += itemTotal;
                            staffStats[staffId].servicesPerformed += (item.quantity || 1);
                            const rate = item.type === 'service' ? 0.10 : 0.05;
                            staffStats[staffId].commission += itemTotal * rate;
                        }
                    });
                 }
            }
        });

        const report = Object.values(staffStats).sort((a, b) => b.revenue - a.revenue);

        return NextResponse.json({
            startDate: startDate.toISOString(),
            endDate: endDate.toISOString(),
            data: report
        });

    } catch (error) {
        console.error('Error generating staff performance report:', error);
        return NextResponse.json({ error: 'Failed to generate report' }, { status: 500 });
    }
}
