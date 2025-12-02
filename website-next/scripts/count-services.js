
import { getPayloadClient } from '../lib/payload';

async function countServices() {
  const payload = await getPayloadClient();
  const count = await payload.count({ collection: 'services' });
  console.log('Total Services:', count.totalDocs);
  
  const services = await payload.find({ collection: 'services', limit: 5 });
  console.log('Sample Services:', services.docs.map(s => s.name));
  process.exit(0);
}

countServices();
