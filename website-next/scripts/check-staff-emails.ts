import { getPayload } from 'payload';
import dotenv from 'dotenv';
import path from 'path';

// Load environment variables from .env file
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const checkStaffEmails = async () => {
  const { default: config } = await import('../payload.config');
  const payload = await getPayload({ config });

  console.log('Checking Staff Emails...');

  const staff = await payload.find({
    collection: 'staff',
    limit: 100,
  });

  console.log(`Found ${staff.totalDocs} staff records.`);
  staff.docs.forEach(s => {
    console.log(`- Staff: ${s.name}, Email: ${s.email || 'N/A'}`);
  });

  process.exit(0);
};

checkStaffEmails();
