
import { getPayloadClient } from '../lib/payload';

async function check() {
  const payload = await getPayloadClient();
  const forms = await payload.find({
    collection: 'consent-forms',
    limit: 100,
  });

  console.log(`Total Forms: ${forms.totalDocs}`);
  forms.docs.forEach(doc => {
    console.log(`- ${JSON.stringify(doc.title)} (ID: ${doc.id})`);
  });
  process.exit(0);
}

check();
