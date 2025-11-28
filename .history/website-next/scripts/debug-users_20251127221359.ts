
import { getPayloadClient } from '../src/lib/payload';

async function debugData() {
  const payload = await getPayloadClient();

  console.log('--- ROLES ---');
  const roles = await payload.find({
    collection: 'roles',
    limit: 100,
  });
  roles.docs.forEach(r => {
    console.log(`Role: ${r.name} (slug: ${r.slug}, id: ${r.id})`);
  });

  console.log('\n--- USERS (First 20) ---');
  const users = await payload.find({
    collection: 'users',
    limit: 20,
  });
  
  users.docs.forEach((u: any) => {
    const roleNames = u.roles?.map((r: any) => {
        if (typeof r === 'string') return r; // ID or slug?
        return `${r.name} (${r.slug})`;
    }).join(', ');
    
    console.log(`User: ${u.name} (email: ${u.email})`);
    console.log(`  - ID: ${u.id}`);
    console.log(`  - Roles Raw: ${JSON.stringify(u.roles)}`);
    console.log(`  - Roles Display: ${roleNames}`);
  });
  
  process.exit(0);
}

debugData();
