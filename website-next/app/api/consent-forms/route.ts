import { getPayloadClient } from '@/lib/payload';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  try {
    const payload = await getPayloadClient();
    const { searchParams } = new URL(req.url);
    const serviceId = searchParams.get('serviceId');

    if (!serviceId) {
      // If no serviceId, return all active consent forms (for library view)
      const forms = await payload.find({
        collection: 'consent-forms',
        limit: 100,
        where: {
          isActive: {
            not_equals: false
          }
        }
      });
      // Return the full paginated response (including docs) so frontend can access .docs
      return NextResponse.json(forms);
    }

    // 1. Fetch the service to get its category
    let service;
    try {
      service = await payload.findByID({
        collection: 'services',
        id: serviceId,
      });
    } catch (error) {
      console.warn(`Service not found: ${serviceId}`);
      // Return empty docs structure to prevent UI crash
      return NextResponse.json({ docs: [] });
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

    return NextResponse.json(forms);
  } catch (error) {
    console.error('Error fetching consent forms:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
