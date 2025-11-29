import { getPayload } from 'payload';
import dotenv from 'dotenv';
import path from 'path';

// Load environment variables from .env file
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const checkUsers = async () => {
  const { default: config } = await import('../payload.config');
  const payload = await getPayload({ config });

  console.log('Checking Users...');

  const users = await payload.find({
    collection: 'users',
    limit: 100,
  });

  console.log(`Found ${users.totalDocs} users.`);
  users.docs.forEach(u => {
    console.log(`- User: ${u.name || u.email}, Email: ${u.email}, Roles: ${u.roles}`);
  });

  process.exit(0);
};

checkUsers();
