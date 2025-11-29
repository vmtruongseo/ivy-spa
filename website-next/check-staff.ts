
import { getPayloadClient } from './lib/payload';

async function checkStaff() {
  const payload = await getPayloadClient();
  
  const emails = [
    'super-manager@ivyspa.com',
    'manager@ivyspa.com',
    'reception@ivyspa.com',
    'doctor@ivyspa.com',
    'nurse@ivyspa.com',
    'therapist@ivyspa.com',
    'admin@ivyspa.com'
  ];

  console.log('Checking Staff records for demo emails...');

  for (const email of emails) {
    const staff = await payload.find({
      collection: 'staff',
      where: {
        email: {
          equals: email,
        },
      },
    });

    if (staff.docs.length > 0) {
      console.log(`✅ Found Staff for ${email}: ID=${staff.docs[0].id}`);
    } else {
      console.log(`❌ NO Staff record for ${email}`);
    }
  }
  
  process.exit(0);
}

checkStaff();
