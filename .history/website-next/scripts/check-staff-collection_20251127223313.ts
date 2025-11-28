
import { getPayloadClient } from '../src/lib/payload';

async function checkStaffCollection() {
  const payload = await getPayloadClient();
  
  console.log('Checking Staff collection...');
  const { docs: staff } = await payload.find({
    collection: 'staff',
    limit: 10,
  });

  console.log(`Found ${staff.length} staff documents.`);
  if (staff.length > 0) {
    console.log('Sample staff:', JSON.stringify(staff[0], null, 2));
  } else {
    console.log('No staff documents found.');
  }
  
  process.exit(0);
}

checkStaffCollection();
