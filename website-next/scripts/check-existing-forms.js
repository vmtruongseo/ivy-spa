import { getPayloadClient } from '../src/lib/payload.js';

async function checkExisting() {
  const payload = await getPayloadClient();

  try {
    const existing = await payload.find({
      collection: 'consent-forms',
      limit: 10
    });
    console.log('Existing forms:', existing.docs.length);
    if (existing.docs.length > 0) {
      console.log('Sample form structure:');
      console.log(JSON.stringify(existing.docs[0], null, 2));
    } else {
      console.log('No existing forms found');
    }
  } catch (error) {
    console.log('ERROR:', error.message);
  }
}

checkExisting();