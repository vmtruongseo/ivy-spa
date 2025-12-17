import { NextRequest, NextResponse } from 'next/server';
import { getPayloadClient } from '@/lib/payload';
import { forms } from '@/scripts/seed-markdown-consent-forms-new';

export async function POST(request: NextRequest) {
  try {
    const payload = await getPayloadClient();

    console.log(`Seeding ${forms.length} consent forms...`);

    const results = [];

    for (const form of forms) {
      try {
        // Check if form already exists
        const existing = await payload.find({
          collection: 'consent-forms',
          where: {
            slug: {
              equals: form.slug
            }
          }
        });

        if (existing.docs.length > 0) {
          console.log(`Form ${form.slug} already exists, skipping...`);
          results.push({ slug: form.slug, status: 'skipped', reason: 'already exists' });
          continue;
        }

        // Create new form
        const created = await payload.create({
          collection: 'consent-forms',
          data: form,
          locale: 'en' // Set default locale for seeding
        });

        console.log(`Created form: ${form.slug}`);
        results.push({ slug: form.slug, status: 'created', id: created.id });

      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        console.error(`Error creating form ${form.slug}:`, error);
        results.push({ slug: form.slug, status: 'error', error: errorMessage });
      }
    }

    return NextResponse.json({
      success: true,
      message: `Processed ${forms.length} consent forms`,
      results
    });

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('Error seeding consent forms:', error);
    return NextResponse.json(
      { error: 'Failed to seed consent forms', details: errorMessage },
      { status: 500 }
    );
  }
}