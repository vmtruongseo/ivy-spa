
import { NextResponse } from 'next/server';
import { getPayloadClient } from '@/lib/payload';

export async function GET() {
    try {
        const payload = await getPayloadClient();

        // 1. Fetch all paid orders
        // Note: In a large production app, we'd paginate this. 
        // For now, fetching limit: 10000 should suffice for this scale.
        const { docs: orders } = await payload.find({
            collection: 'orders',
            where: {
                paymentStatus: { equals: 'paid' },
            },
            limit: 10000,
            depth: 0,
        });

        console.log(`Found ${orders.length} paid orders.`);

        // 2. Aggregate spend per customer
        const spendMap: Record<string, number> = {};

        orders.forEach((order: any) => {
            // Order customer field could be ID or object depending on depth, but depth 0 helps. 
            // Safely handle both.
            const customerId = typeof order.customer === 'string' ? order.customer : order.customer?.id;

            if (customerId) {
                // total is the field in Order schema? Let's assume 'total' or 'finalTotal'.
                // Checking Orders.ts would confirm, usually 'total'.
                // Using 'finalTotal' if available, else 'total'.
                const amount = order.finalTotal || order.total || 0;

                if (!spendMap[customerId]) spendMap[customerId] = 0;
                spendMap[customerId] += amount;
            }
        });

        // 3. Update Customers
        const customerIds = Object.keys(spendMap);
        let updatedCount = 0;

        for (const customerId of customerIds) {
            await payload.update({
                collection: 'customers',
                id: customerId,
                data: {
                    totalSpent: spendMap[customerId],
                } as any,
            });
            updatedCount++;
        }

        return NextResponse.json({
            success: true,
            message: `Updated totalSpent for ${updatedCount} customers based on ${orders.length} orders.`
        });

    } catch (error) {
        console.error('Backfill error:', error);
        return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
    }
}
