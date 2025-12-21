
import { getPayloadClient } from '../../lib/payload';

async function debug() {
    const payload = await getPayloadClient();

    console.log('--- Categories ---');
    const cats = await payload.find({ collection: 'categories', limit: 100 });
    cats.docs.forEach((c: any) => console.log(`- ${c.name?.en} (ID: ${c.id})`));

    console.log('\n--- Services ---');
    const servs = await payload.find({ collection: 'services', limit: 100 });
    servs.docs.forEach((s: any) => console.log(`- ${s.name?.en} (ID: ${s.id})`));

    process.exit(0);
}

debug();
