import { NextRequest, NextResponse } from 'next/server';
import { getPayloadClient } from '@/lib/payload';

export async function GET(request: NextRequest) {
  try {
    const payload = await getPayloadClient();
    const { searchParams } = new URL(request.url);

    const limit = parseInt(searchParams.get('limit') || '50');
    const page = parseInt(searchParams.get('page') || '1');
    const category = searchParams.get('category');

    const query: any = {
      where: {
        isPublic: {
          equals: true,
        },
      },
    };

    if (category) {
      query.where.category = {
        equals: category,
      };
    }

    const templates = await payload.find({
      collection: 'workflow-templates',
      ...query,
      limit,
      page,
      sort: '-createdAt',
    });

    return NextResponse.json(templates);
  } catch (error) {
    console.error('Error fetching workflow templates:', error);
    return NextResponse.json(
      { error: 'Failed to fetch workflow templates' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const payload = await getPayloadClient();
    const body = await request.json();

    const template = await payload.create({
      collection: 'workflow-templates',
      data: body,
    });

    return NextResponse.json(template);
  } catch (error) {
    console.error('Error creating workflow template:', error);
    return NextResponse.json(
      { error: 'Failed to create workflow template' },
      { status: 500 }
    );
  }
}