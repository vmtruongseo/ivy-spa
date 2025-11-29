import { getPayload } from 'payload';
import dotenv from 'dotenv';
import path from 'path';

// Load environment variables from .env file
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const migrateTips = async () => {
  // Dynamic import to ensure env vars are loaded first
  const { default: config } = await import('../payload.config');
  const payload = await getPayload({ config });

  console.log('Starting Tip Migration...');

  // 1. Fetch all completed orders
  const orders = await payload.find({
    collection: 'orders',
    where: {
      status: {
        equals: 'completed',
      },
    },
    limit: 1000, // Adjust limit as needed
  });

  console.log(`Found ${orders.totalDocs} completed orders.`);

  // 2. Fetch Tip Settings
  const settings = await payload.findGlobal({
    slug: 'tip-settings',
  });
  // @ts-ignore
  const feePercent = settings.digitalTipFee || 0;

  let migratedCount = 0;
  let skippedCount = 0;

  for (const order of orders.docs) {
    if (!order.tips || order.tips.length === 0) {
      continue;
    }

    // Check if tips already exist for this order
    const existingTips = await payload.find({
      collection: 'tip-records',
      where: {
        order: {
          equals: order.id,
        },
      },
    });

    if (existingTips.totalDocs > 0) {
      skippedCount++;
      continue;
    }

    console.log(`Migrating tips for Order ${order.id}...`);

    for (const tip of order.tips) {
      let finalAmount = tip.amount;

      // Apply Digital Tip Fee
      if (tip.method === 'digital') {
        if (feePercent > 0) {
          const fee = (tip.amount * feePercent) / 100;
          finalAmount = tip.amount - fee;
        }
      }

      await payload.create({
        collection: 'tip-records',
        data: {
          order: order.id,
          staff: [typeof tip.staff === 'object' ? tip.staff.id : tip.staff],
          amount: finalAmount,
          method: tip.method || 'cash',
          payoutStatus: tip.method === 'cash' ? 'kept_by_staff' : 'held_by_spa',
          payoutDate: new Date().toISOString(),
        },
      });
    }
    migratedCount++;
  }

  console.log('Migration Complete.');
  console.log(`Migrated Orders: ${migratedCount}`);
  console.log(`Skipped Orders (Already existed): ${skippedCount}`);
  process.exit(0);
};

migrateTips();
