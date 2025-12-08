import { getPayloadClient } from '@/lib/payload';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const payload = await getPayloadClient();

    // 1. Ensure Payment Methods Exist
    const paymentMethods = [
      {
        name: 'Thanh toán khi nhận hàng (COD)',
        type: 'cod',
        description: 'Thanh toán bằng tiền mặt khi nhân viên giao hàng đến.',
        enabled: true,
      },
      {
        name: 'Chuyển khoản ngân hàng',
        type: 'bank_transfer',
        description: 'Quét mã QR hoặc chuyển khoản trực tiếp.',
        instructions: '<p>Ngân hàng: <strong>Vietcombank</strong><br/>Số tài khoản: <strong>1234 5678 9999</strong><br/>Chủ tài khoản: <strong>IVY BEAUTY SPA</strong><br/>Nội dung: <strong>[SĐT] - Thanh toan don hang</strong></p>',
        enabled: true,
      }
    ];

    const methodMap: Record<string, string> = {};

    for (const method of paymentMethods) {
      const existing = await payload.find({
        collection: 'payment-methods',
        where: { type: { equals: method.type } },
      });
      
      if (existing.docs.length > 0) {
        methodMap[method.type] = existing.docs[0].id;
      } else {
        const created = await payload.create({
          collection: 'payment-methods',
          data: method as any,
        });
        methodMap[method.type] = created.id;
      }
    }

    // 2. Find Orders with Legacy Payment Methods
    // We use depth: 0 to avoid population errors (CastError)
    const orders = await payload.find({
      collection: 'orders',
      limit: 1000,
      depth: 0, 
    });

    let updatedCount = 0;
    const errors: any[] = [];

    for (const order of orders.docs) {
      const currentMethod = order.paymentMethod;
      let newMethodId: string | null = null;

      // Check if it's a legacy string
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const methodValue = currentMethod as any;

      if (typeof methodValue === 'string') {
        if (methodValue === 'cash' || methodValue === 'cod') {
          newMethodId = methodMap['cod'];
        } else if (methodValue === 'banking' || methodValue === 'bank_transfer') {
          newMethodId = methodMap['bank_transfer'];
        } else if (typeof methodValue === 'string' && !methodValue.match(/^[0-9a-fA-F]{24}$/)) {
            // String but not ObjectId format, and not matched above
            // Default to COD? Or log error?
            // Let's default to COD for safety if it looks like 'cash'
             newMethodId = methodMap['cod'];
        }
      }

      if (newMethodId && newMethodId !== currentMethod) {
        try {
          await payload.update({
            collection: 'orders',
            id: order.id,
            data: {
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              paymentMethod: newMethodId as any,
            },
          });
          updatedCount++;
        } catch (err) {
          console.error(`Failed to update order ${order.id}:`, err);
          errors.push({ id: order.id, error: err });
        }
      }
    }

    return NextResponse.json({
      success: true,
      message: `Migrated ${updatedCount} orders`,
      totalOrders: orders.totalDocs,
      errors,
      methodMap
    });

  } catch (error) {
    console.error('Migration error:', error);
    return NextResponse.json({ error: 'Failed to migrate orders' }, { status: 500 });
  }
}
