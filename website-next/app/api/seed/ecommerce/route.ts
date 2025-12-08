import { getPayloadClient } from '@/lib/payload';
import { NextResponse } from 'next/server';

export async function GET() {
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

    for (const method of paymentMethods) {
      try {
        const existing = await payload.find({
          collection: 'payment-methods',
          where: { code: { equals: method.code } },
        });

        if (existing.docs.length === 0) {
          await payload.create({
            collection: 'payment-methods',
            data: method as any,
          });
          console.log('Created payment method: ' + method.name);
        }
      } catch (e) {
        console.error('Error seeding payment method ' + method.code, e);
      }
    }

    // Seed Shipping Methods
    const shippingMethods = [
      {
        name: 'Giao hàng tiêu chuẩn',
        type: 'flat_rate',
        rate: 30000,
        enabled: true,
      },
      {
        name: 'Giao hàng nhanh',
        type: 'flat_rate',
        rate: 50000,
        enabled: true,
      },
      {
        name: 'Miễn phí vận chuyển',
        type: 'free_shipping',
        rate: 0,
        enabled: true,
        conditions: {
            minOrderValue: 1000000
        }
      }
    ];

    try {
        for (const method of shippingMethods) {
            const existing = await payload.find({
                collection: 'shipping-methods',
                where: { name: { equals: method.name } },
            });
            if (existing.docs.length === 0) {
                await payload.create({
                    collection: 'shipping-methods',
                    data: method as any,
                });
                console.log('Created shipping method: ' + method.name);
            }
        }
    } catch (e) {
        console.warn('Skipping shipping-methods seeding', e);
    }

    return NextResponse.json({ success: true, message: 'Ecommerce data seeded' });
  } catch (error) {
    console.error('Seeding error:', error);
    return NextResponse.json({ error: 'Failed to seed', details: String(error) }, { status: 500 });
  }
}
