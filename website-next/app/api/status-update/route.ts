import { NextRequest, NextResponse } from 'next/server';
import { getPayloadClient } from '@/lib/payload';

/**
 * Generic API endpoint to update status for any collection.
 * POST /api/status-update
 * Body: { collection: string, id: string, status: string }
 */
export async function POST(request: NextRequest) {
    try {
        const { collection, id, status } = await request.json();

        if (!collection || !id || !status) {
            return NextResponse.json(
                { error: 'Missing required fields: collection, id, status' },
                { status: 400 }
            );
        }

        // Allowed collections for status update
        const allowedCollections = [
            'services',
            'products',
            'packages',
            'categories',
            'locations',
            'posts',
            'rooms',
            'staff',
        ];

        if (!allowedCollections.includes(collection)) {
            return NextResponse.json(
                { error: `Collection ${collection} is not allowed for status update` },
                { status: 403 }
            );
        }

        const payload = await getPayloadClient();

        const result = await payload.update({
            collection: collection as any,
            id,
            data: { status },
        });

        return NextResponse.json({
            success: true,
            message: `Status updated to ${status}`,
            data: result,
        });
    } catch (error) {
        console.error('Error updating status:', error);
        return NextResponse.json(
            { error: 'Failed to update status' },
            { status: 500 }
        );
    }
}
