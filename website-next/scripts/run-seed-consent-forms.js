import { getPayloadClient } from '../src/lib/payload.js';
import { forms } from './seed-markdown-consent-forms-final-fixed5.js';

async function seedConsentForms() {
  const results = []; // Track seeding results

  try {
    const payload = await getPayloadClient();

    console.log(`Seeding ${forms.length} consent forms...`);

    // First, delete all existing forms to start fresh
    console.log('Deleting existing consent forms...');
    const allExisting = await payload.find({
      collection: 'consent-forms',
      limit: 1000 // Get all forms
    });

    for (const existingForm of allExisting.docs) {
      await payload.delete({
        collection: 'consent-forms',
        id: existingForm.id
      });
    }

    console.log(`Deleted ${allExisting.docs.length} existing forms.`);

    console.log('No existing forms found, proceeding with seeding...');

    for (const form of forms) {
      try {
        // Check if form already exists by title
        const existing = await payload.find({
          collection: 'consent-forms',
          where: {
            title: {
              equals: form.title.en
            }
          }
        });

        if (existing.docs.length > 0) {
          console.log(`Form "${form.title.en}" already exists, skipping...`);
          results.push({ title: form.title.en, status: 'skipped', reason: 'already exists' });
          continue;
        }

        // Create new form - remove slug from data
        const formData = { ...form };
        delete formData.slug; // Remove slug as it's not in the collection schema

        const created = await payload.create({
          collection: 'consent-forms',
          data: formData
        });

        console.log(`Created form: ${form.title.en}`);
        results.push({ title: form.title.en, status: 'created', id: created.id });

      } catch (error) {
        console.error(`Error creating form "${form.title?.en || 'unknown'}":`, error);
        results.push({ title: form.title?.en || 'unknown', status: 'error', error: error.message });
      }
    }

    console.log('Seeding completed!');
    console.log('Results summary:');
    console.log('- Created:', results.filter(r => r.status === 'created').length);
    console.log('- Skipped:', results.filter(r => r.status === 'skipped').length);
    console.log('- Errors:', results.filter(r => r.status === 'error').length);

  } catch (error) {
    console.error('Error seeding consent forms:', error);
  }
}

seedConsentForms().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});