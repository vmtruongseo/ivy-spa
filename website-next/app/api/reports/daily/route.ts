import { NextRequest, NextResponse } from 'next/server';
import { getPayloadClient } from '@/lib/payload';

export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const dateParam = searchParams.get('date');
        
        const targetDate = dateParam ? new Date(dateParam) : new Date();
        const startOfDay = new Date(targetDate);
        startOfDay.setHours(0, 0, 0, 0);
        
        const endOfDay = new Date(targetDate);
        endOfDay.setHours(23, 59, 59, 999);

        const payload = await getPayloadClient();

        // 1. Fetch Completed Orders for Revenue
        const { docs: orders } = await payload.find({
            collection: 'orders',
            where: {
                and: [
                    { createdAt: { greater_than_equal: startOfDay.toISOString() } },
                    { createdAt: { less_than_equal: endOfDay.toISOString() } },
                    { status: { equals: 'completed' } }
                ]
            },
            depth: 1,
            limit: 1000,
        });

        // 2. Fetch Bookings for Staff Performance
        const { docs: bookings } = await payload.find({
            collection: 'bookings',
            where: {
                and: [
                    { startTime: { greater_than_equal: startOfDay.toISOString() } },
                    { startTime: { less_than_equal: endOfDay.toISOString() } },
                    { status: { not_equals: 'cancelled' } } // Include all non-cancelled
                ]
            },
            depth: 1,
            limit: 1000,
        });

        // --- Analysis ---

        // Revenue Stats
        let totalRevenue = 0;
        const revenueByMethod: Record<string, number> = {};
        let itemsSold = 0;
        const serviceCounts: Record<string, number> = {};

        orders.forEach((order: any) => {
            let orderRevenue = order.total || 0;

            // Subtract tips from revenue
            if (order.tips && Array.isArray(order.tips)) {
                const tipTotal = order.tips.reduce((sum: number, t: any) => sum + (t.amount || 0), 0);
                orderRevenue -= tipTotal;
            }

            totalRevenue += orderRevenue;
            
            const method = order.paymentMethod || 'unknown';
            revenueByMethod[method] = (revenueByMethod[method] || 0) + orderRevenue;

            if (order.items) {
                itemsSold += order.items.reduce((acc: number, item: any) => acc + (item.quantity || 0), 0);
                
                // Count Top Services
                order.items.forEach((item: any) => {
                    if (item.type === 'service') {
                        const serviceName = item.name || 'Unknown Service';
                        serviceCounts[serviceName] = (serviceCounts[serviceName] || 0) + (item.quantity || 1);
                    }
                });
            }
        });

        // Sort Top Services
        const topServices = Object.entries(serviceCounts)
            .map(([name, count]) => ({ name, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 5);

        // Staff Stats
        const staffStats: Record<string, { name: string; bookings: number; revenue: number; services: string[] }> = {};

        // Map bookings to staff
        bookings.forEach((booking: any) => {
            if (booking.staff) {
                const staffId = typeof booking.staff === 'string' ? booking.staff : booking.staff.id;
                const staffName = typeof booking.staff === 'string' ? 'Unknown' : booking.staff.name;

                if (!staffStats[staffId]) {
                    staffStats[staffId] = { name: staffName, bookings: 0, revenue: 0, services: [] };
                }

                staffStats[staffId].bookings += 1;
                
                // Add service names
                if (booking.service) {
                    const services = Array.isArray(booking.service) ? booking.service : [booking.service];
                    services.forEach((s: any) => {
                        if (s.name && !staffStats[staffId].services.includes(s.name)) {
                            staffStats[staffId].services.push(s.name);
                        }
                    });
                }
            }
        });

        // Attribute revenue to staff (approximate via linked orders)
        // If an order is linked to a booking, attribute that revenue to the booking's staff
        orders.forEach((order: any) => {
            if (order.booking) {
                const bookingId = typeof order.booking === 'string' ? order.booking : order.booking.id;
                const linkedBooking = bookings.find(b => b.id === bookingId);
                
                if (linkedBooking && linkedBooking.staff) {
                    const staffId = typeof linkedBooking.staff === 'string' ? linkedBooking.staff : linkedBooking.staff.id;
                    if (staffStats[staffId]) {
                        staffStats[staffId].revenue += order.total || 0;
                    }
                }
            }
        });

        return NextResponse.json({
            date: targetDate.toISOString(),
            summary: {
                totalRevenue,
                totalOrders: orders.length,
                totalBookings: bookings.length,
                itemsSold,
            },
            topServices,
            revenueByMethod,
            staffPerformance: Object.values(staffStats),
        });

    } catch (error) {
        console.error('Error generating daily report:', error);
        return NextResponse.json({ error: 'Failed to generate report' }, { status: 500 });
    }
}
