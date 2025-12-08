import { getPayloadClient } from '@/lib/payload';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const payload = await getPayloadClient();

    console.log('Finding "cash" payment method...');
    const cashMethod = await payload.find({
      collection: 'payment-methods',
      where: { code: { equals: 'cash' } },
    });

    if (cashMethod.docs.length === 0) {
      return NextResponse.json({ error: 'Payment method "cash" not found. Please run seed first.' }, { status: 400 });
    }

    const cashId = cashMethod.docs[0].id;
    console.log(`Found "cash" ID: ${cashId}`);

    console.log('Fixing orders with paymentMethod = "cash"...');

    // Access Mongoose model directly
    // @ts-ignore - accessing internal property of mongodb adapter
    const OrderModel = payload.db.models ? payload.db.models['orders'] : null;
    
    if (!OrderModel) {
        return NextResponse.json({ error: 'Could not find Order model' }, { status: 500 });
    }

    // Update "cash" string to ObjectId
    const result = await OrderModel.updateMany(
      { paymentMethod: 'cash' },
      { $set: { paymentMethod: cashId } }
    );

    console.log(`Updated ${result.modifiedCount} orders.`);

    // Also check for other codes
    let codCount = 0;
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
        codCount = resultCod.modifiedCount;
        console.log(`Updated ${codCount} orders (COD).`);
    }

    let bankCount = 0;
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
        bankCount = resultBank.modifiedCount;
        console.log(`Updated ${bankCount} orders (Bank Transfer).`);
    }

    return NextResponse.json({ 
        success: true, 
        message: 'Orders fixed', 
        updated: {
            cash: result.modifiedCount,
            cod: codCount,
            bank: bankCount
        }
    });
  } catch (error) {
    console.error('Fix error:', error);
    return NextResponse.json({ error: 'Failed to fix', details: String(error) }, { status: 500 });
  }
}
