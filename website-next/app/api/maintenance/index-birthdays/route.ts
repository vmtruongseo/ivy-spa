
import { NextResponse } from 'next/server';
import { getPayloadClient } from '@/lib/payload';

export async function GET() {
    try {
        const payload = await getPayloadClient();

        // Fetch customers with DOB
        const { docs: customers } = await payload.find({
            collection: 'customers',
            where: {
                dob: { exists: true },
            },
            limit: 10000,
            depth: 0,
        });

        console.log(`Found ${customers.length} customers with DOB.`);

        let updatedCount = 0;

        for (const customer of customers) {
            if (customer.dob) {
                const date = new Date(customer.dob);
                const birthMonth = date.getMonth() + 1;
                const birthDay = date.getDate();

                // Update if missing or different
                // Update if missing or different
                if ((customer as any).birthMonth !== birthMonth || (customer as any).birthDay !== birthDay) {
                    await payload.update({
                        collection: 'customers',
                        id: customer.id,
                        data: {
                            birthMonth,
                            birthDay
                        } as any
                    });
                    updatedCount++;
                }
            }
        }

        return NextResponse.json({
            success: true,
            message: `Updated birth index for ${updatedCount} customers.`
        });

    } catch (error) {
        console.error('Backfill Birth Index Error:', error);
        return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
    }
}
