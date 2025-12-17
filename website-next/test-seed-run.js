// Test script to seed consent forms directly
import { getPayloadClient } from './src/lib/payload.js';
import { forms } from './scripts/seed-markdown-consent-forms-new.js';

async function seedConsentForms() {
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
          data: form
        });

        console.log(`Created form: ${form.slug}`);
        results.push({ slug: form.slug, status: 'created', id: created.id });

      } catch (error) {
        console.error(`Error creating form ${form.slug}:`, error);
        results.push({ slug: form.slug, status: 'error', error: error.message });
      }
    }

    console.log('Seeding completed!');
    console.log('Results:', results);

  } catch (error) {
    console.error('Error seeding consent forms:', error);
  }
}

seedConsentForms();