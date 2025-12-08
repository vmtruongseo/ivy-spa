import { CollectionAfterChangeHook } from 'payload';

export const createVoucherOnOrder: CollectionAfterChangeHook = async ({ doc, req, operation }) => {
  // Only run on update (when status changes) or create if created as completed
  if (doc.status !== 'completed') {
    return;
  }

  if (!doc.items || !Array.isArray(doc.items)) return;

  for (const item of doc.items) {
    if (item.type === 'product' && item.product) {
      let productId = typeof item.product === 'object' ? item.product.id : item.product;
      
      const product = await req.payload.findByID({
        collection: 'products',
        id: productId,
      }) as any;

      if (product.type === 'gift_card' && product.voucherConfig) {
        const quantity = item.quantity || 1;
        
        for (let i = 0; i < quantity; i++) {
            const code = generateVoucherCode();
            
            const expiryDate = new Date();
            expiryDate.setDate(expiryDate.getDate() + (product.voucherConfig.validityDays || 365));

            await req.payload.create({
                collection: 'vouchers',
                data: {
                    code: code,
                    value: product.voucherConfig.value,
                    balance: product.voucherConfig.value,
                    customerName: doc.customerInfo?.fullName || 'Guest',
                    expiryDate: expiryDate.toISOString(),
                    status: 'active',
                    issuedBy: req.user?.id,
                }
            });
        }
      }
    }
  }
};

function generateVoucherCode(length = 8): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let result = '';
    for (let i = 0; i < length; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return 'GIFT-' + result;
}
