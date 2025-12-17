import { NextResponse } from 'next/server';
import { getPayloadClient } from '@/lib/payload';
import { seedTemplates } from '@/modules/automation/seed/templates';

export async function GET() {
  return NextResponse.json({ message: 'Seed API is accessible' });
}

export async function POST() {
  try {
    const payload = await getPayloadClient();
    await seedTemplates(payload);
    return NextResponse.json({ success: true, message: 'Templates seeded successfully' });
  } catch (error) {
    console.error('Seeding Error:', error);
    return NextResponse.json({ error: 'Failed to seed templates' }, { status: 500 });
  }
}
