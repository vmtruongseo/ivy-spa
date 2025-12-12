import { getPayloadClient } from '../lib/payload';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

async function seed() {
  try {
    const payload = await getPayloadClient();

    // Seed Payment Methods
    const paymentMethods = [
      {
        name: 'Tiền mặt (Cash)',
        code: 'cash',
        type: 'offline',
        isActive: true,
      },
      {
        name: 'Thẻ tín dụng (Credit Card)',
        code: 'credit_card',
        type: 'offline',
        isActive: true,
      },
      {
        name: 'Chuyển khoản ngân hàng',
        code: 'bank_transfer',
        type: 'bank_transfer',
        isActive: true,
      },
      {
        name: 'Thanh toán khi nhận hàng (COD)',
        code: 'cod',
        type: 'offline',
        isActive: true,
      }
    ];

    console.log('Seeding Payment Methods...');
    for (const method of paymentMethods) {
      const existing = await payload.find({
        collection: 'payment-methods',
        where: { code: { equals: method.code } },
      });
      if (existing.docs.length === 0) {
        await payload.create({
          collection: 'payment-methods',
          data: method as any,
        });
        console.log(`Created: ${method.name}`);
      } else {
        console.log(`Exists: ${method.name}`);
      }
    }

    console.log('Done!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
}

seed();
