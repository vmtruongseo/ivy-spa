import { getPayloadClient } from '../lib/payload';

async function migrateCustomers() {
  const payload = await getPayloadClient();

  console.log('🚀 Starting Customer Migration...');

  try {
    // Debug: Count all users
    const allUsers = await payload.find({
      collection: 'users',
      limit: 1,
    });
    console.log(`Total users in DB: ${allUsers.totalDocs}`);

    // 1. Fetch all users with role 'customer'
    const users = await payload.find({
      collection: 'users',
      where: {
        roles: {
          contains: 'customer',
        },
      },
      limit: 1000, // Adjust limit as needed
    });

    console.log(`Found ${users.totalDocs} users with 'customer' role.`);

    let createdCount = 0;
    let skippedCount = 0;

    for (const user of users.docs) {
      // 2. Check if Customer profile already exists
      const existingCustomer = await payload.find({
        collection: 'customers',
        where: {
          user: {
            equals: user.id,
          },
        },
      });

      if (existingCustomer.totalDocs > 0) {
        console.log(`Skipping user ${user.email} - Customer profile already exists.`);
        skippedCount++;
        continue;
      }

      // 3. Create Customer profile
      try {
        await payload.create({
          collection: 'customers',
          data: {
            fullName: user.name || 'Unknown',
            email: user.email,
            phone: user.phone || '',
            user: user.id,
            loyaltyPoints: 0,
          },
        });
        console.log(`Created Customer profile for ${user.email}`);
        createdCount++;
      } catch (error) {
        console.error(`Failed to create customer for user ${user.email}:`, error);
      }
    }

    console.log(`Migration Complete! Created: ${createdCount}, Skipped: ${skippedCount}`);

  } catch (error) {
    console.error('Migration failed:', error);
  }
  
  process.exit(0);
}

migrateCustomers();
