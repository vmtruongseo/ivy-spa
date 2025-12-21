import { getPayloadClient } from '@/lib/payload';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const serviceId = searchParams.get('serviceId');

        if (!serviceId) {
            return NextResponse.json({ error: 'Service ID is required' }, { status: 400 });
        }

        const payload = await getPayloadClient();

        // 1. Fetch the service to get its category
        let service;
        try {
            service = await payload.findByID({
                collection: 'services',
                id: serviceId,
            });
        } catch (error) {
            console.warn(`Service not found: ${serviceId}`);
            // If service not found, return empty list or 404? 
            // Returning empty list is safer for UI to not crash
            return NextResponse.json([]);
        }

        const categoryId = service.category && typeof service.category === 'object' ? service.category.id : service.category;

        // 2. Find forms matching: All Services OR Specific Service OR Specific Category
        const whereConditions: any[] = [
            {
                isRequiredForAllServices: {
                    equals: true,
                },
            },
            {
                requiredServices: {
                    contains: serviceId,
                },
            },
            {
                relatedServices: {
                    contains: serviceId,
                },
            },
        ];

        if (categoryId) {
            whereConditions.push({
                requiredCategories: {
                    contains: categoryId,
                },
            });
        }

        const forms = await payload.find({
            collection: 'consent-forms',
            where: {
                or: whereConditions,
                and: [
                    {
                        isActive: {
                            not_equals: false,
                        },
                    },
                ],
            },
        });

        return NextResponse.json(forms.docs);
    } catch (error) {
        console.error('Error fetching consent forms:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
