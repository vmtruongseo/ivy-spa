import { getPayloadClient } from '../lib/payload';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

async function fixOrders() {
  try {
    const payload = await getPayloadClient();

    console.log('Finding "cash" payment method...');
    const cashMethod = await payload.find({
      collection: 'payment-methods',
      where: { code: { equals: 'cash' } },
    });

    if (cashMethod.docs.length === 0) {
      console.error('Payment method "cash" not found. Please run seed-payments.ts first.');
      process.exit(1);
    }

    const cashId = cashMethod.docs[0].id;
    console.log(`Found "cash" ID: ${cashId}`);

    console.log('Fixing orders with paymentMethod = "cash"...');

    // Access Mongoose model directly to bypass schema validation during find
    // Note: This assumes MongoDB adapter
    const OrderModel = payload.db.models['orders'];
    
    if (!OrderModel) {
        console.error('Could not find Order model');
        process.exit(1);
    }

    // Update "cash" string to ObjectId
    const result = await OrderModel.updateMany(
      { paymentMethod: 'cash' },
      { $set: { paymentMethod: cashId } }
    );

    console.log(`Updated ${result.modifiedCount} orders.`);

    // Also check for other codes if necessary
    const codMethod = await payload.find({
        collection: 'payment-methods',
        where: { code: { equals: 'cod' } },
    });
    if (codMethod.docs.length > 0) {
        const codId = codMethod.docs[0].id;
        const resultCod = await OrderModel.updateMany(
            { paymentMethod: 'cod' },
            { $set: { paymentMethod: codId } }
        );
        console.log(`Updated ${resultCod.modifiedCount} orders (COD).`);
    }

    const bankMethod = await payload.find({
        collection: 'payment-methods',
        where: { code: { equals: 'bank_transfer' } },
    });
    if (bankMethod.docs.length > 0) {
        const bankId = bankMethod.docs[0].id;
        const resultBank = await OrderModel.updateMany(
            { paymentMethod: 'bank_transfer' },
            { $set: { paymentMethod: bankId } }
        );
        console.log(`Updated ${resultBank.modifiedCount} orders (Bank Transfer).`);
    }

    console.log('Done!');
    process.exit(0);
  } catch (error) {
    console.error('Fix error:', error);
    process.exit(1);
  }
}

fixOrders();
