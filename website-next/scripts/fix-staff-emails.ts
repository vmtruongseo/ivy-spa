import { getPayload } from 'payload';
import dotenv from 'dotenv';
import path from 'path';

// Load environment variables from .env file
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const fixStaffEmails = async () => {
  const { default: config } = await import('../payload.config');
  const payload = await getPayload({ config });

  console.log('Fixing Staff Emails...');

  const users = await payload.find({
    collection: 'users',
    limit: 100,
  });

  const staff = await payload.find({
    collection: 'staff',
    limit: 100,
  });

  const roles = await payload.find({
    collection: 'roles',
    limit: 10,
  });
  const defaultRole = roles.docs.find(r => r.slug === 'staff') || roles.docs[0];

  let updatedCount = 0;

  for (const s of staff.docs) {
    if (!s.email) {
      // Find matching user by name
      const matchingUser = users.docs.find(u => u.name === s.name);
      
      if (matchingUser) {
        console.log(`Updating Staff "${s.name}" with email "${matchingUser.email}"...`);
        
        const updateData: any = {
          email: matchingUser.email,
        };

        // Fix missing roles if necessary
        if (!s.roles || (Array.isArray(s.roles) && s.roles.length === 0)) {
            updateData.roles = [defaultRole.id];
        }

        await payload.update({
          collection: 'staff',
          id: s.id,
          data: updateData,
        });
        updatedCount++;
      } else {
        console.log(`No matching user found for Staff "${s.name}"`);
      }
    }
  }

  console.log(`Updated ${updatedCount} staff records.`);
  process.exit(0);
};

fixStaffEmails();
