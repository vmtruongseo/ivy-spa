import { getPayloadClient } from '@/lib/payload';
import { NextRequest, NextResponse } from 'next/server';
import { startOfMonth, endOfMonth, eachDayOfInterval, format, subMonths } from 'date-fns';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const period = searchParams.get('period') || 'month'; // 'month', 'week', 'year'
    
    const payload = await getPayloadClient();
    
    // Default to current month
    const now = new Date();
    let start = startOfMonth(now);
    let end = endOfMonth(now);

    if (period === 'last_month') {
        start = startOfMonth(subMonths(now, 1));
        end = endOfMonth(subMonths(now, 1));
    }

    // Fetch orders
    const orders = await payload.find({
      collection: 'orders',
      where: {
        createdAt: {
          greater_than_equal: start.toISOString(),
          less_than_equal: end.toISOString(),
        },
        status: {
          not_equals: 'cancelled',
        },
      },
      limit: 1000,
    });

    // Fetch bookings for estimated revenue
    const bookings = await payload.find({
      collection: 'bookings',
      where: {
        startTime: {
          greater_than_equal: start.toISOString(),
          less_than_equal: end.toISOString(),
        },
        status: {
          not_equals: 'cancelled',
        },
      },
      depth: 1, // Populate service to get price
      limit: 1000,
    });

    // Calculate metrics
    let estimatedRevenue = 0;
    let confirmedRevenue = 0;

    bookings.docs.forEach((booking: any) => {
      const servicePrice = booking.service?.price || 0;
      
      // 1. Estimated Revenue (All non-cancelled bookings)
      estimatedRevenue += servicePrice;

      // 2. Confirmed/Checked-in Revenue
      if (['confirmed', 'checked-in', 'in-service'].includes(booking.status)) {
        confirmedRevenue += servicePrice;
      }
    });

    // Aggregate by day (using Orders for Actual Revenue)
    const dailyRevenue: Record<string, number> = {};
    const days = eachDayOfInterval({ start, end });

    // Initialize days with 0
    days.forEach(day => {
        dailyRevenue[format(day, 'yyyy-MM-dd')] = 0;
    });

    orders.docs.forEach((order: any) => {
        const date = format(new Date(order.createdAt), 'yyyy-MM-dd');
        if (dailyRevenue[date] !== undefined) {
            let orderRevenue = order.total || 0;
            if (order.tips && Array.isArray(order.tips)) {
                const tipTotal = order.tips.reduce((sum: number, t: any) => sum + (t.amount || 0), 0);
                orderRevenue -= tipTotal;
            }
            dailyRevenue[date] += orderRevenue;
        }
    });

    const data = days.map(day => ({
        date: format(day, 'dd/MM'),
        fullDate: format(day, 'yyyy-MM-dd'),
        revenue: dailyRevenue[format(day, 'yyyy-MM-dd')],
    }));

    const totalRevenue = orders.docs.reduce((sum: number, order: any) => {
        let orderRevenue = order.total || 0;
        if (order.tips && Array.isArray(order.tips)) {
            const tipTotal = order.tips.reduce((s: number, t: any) => s + (t.amount || 0), 0);
            orderRevenue -= tipTotal;
        }
        return sum + orderRevenue;
    }, 0);
    const totalOrders = orders.docs.length;

    return NextResponse.json({
        data,
        summary: {
            totalRevenue, // Actual Revenue (Paid)
            estimatedRevenue, // Potential from Bookings
            confirmedRevenue, // Likely from Confirmed/Checked-in
            totalOrders,
            averageOrderValue: totalOrders > 0 ? totalRevenue / totalOrders : 0,
        }
    });

  } catch (error) {
    console.error('Error generating revenue report:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
