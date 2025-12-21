
import { getPayloadClient } from '../lib/payload';

async function debugData() {
    const payload = await getPayloadClient();

    console.log('--- Services ---');
    const services = await payload.find({ collection: 'services', limit: 5 });
    console.log(`Count: ${services.totalDocs}`);
    services.docs.forEach((s: any) => {
        console.log(`Service: ${s.name?.vi || s.name} [Status: ${s.status}]`);
    });

    console.log('\n--- Staff ---');
    const staff = await payload.find({ collection: 'staff', limit: 5 });
    console.log(`Count: ${staff.totalDocs}`);
    staff.docs.forEach((s: any) => {
        console.log(`Staff: ${s.name} [Status: ${s.status}]`);
    });

    process.exit(0);
}

debugData();
