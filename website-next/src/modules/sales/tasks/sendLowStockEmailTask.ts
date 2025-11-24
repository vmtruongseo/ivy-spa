import { TaskConfig } from 'payload';

interface SendLowStockEmailInput {
  productId: string;
  currentStock: number;
}

export const sendLowStockEmailTask: TaskConfig = {
  slug: 'sendLowStockEmail',
  inputSchema: [
    {
      name: 'productId',
      type: 'text',
      required: true,
    },
    {
      name: 'currentStock',
      type: 'number',
      required: true,
    },
  ],
  handler: async ({ input, req }) => {
    const { productId, currentStock } = input as SendLowStockEmailInput;

    try {
      // 1. Fetch Product
      const product = await req.payload.findByID({
        collection: 'products',
        id: productId,
      });

      if (!product) {
        return { output: { sent: false, reason: 'Product not found' } };
      }

      // 2. Fetch Settings
      let settings;
      try {
        settings = await req.payload.findGlobal({
          slug: 'notification-settings',
        });
      } catch (e) {
        settings = { adminAlerts: { lowStock: true } };
      }

      if (settings?.adminAlerts?.lowStock === false) {
        return { output: { sent: false, reason: 'Low stock alerts disabled' } };
      }

      const recipient = settings?.adminAlerts?.alertEmail;
      if (!recipient) {
        return { output: { sent: false, reason: 'No alert email configured' } };
      }

      // 3. Construct Email
      const subject = `Low Stock Alert: ${product.name}`;
      const html = `
        <div style="font-family: sans-serif;">
          <h2 style="color: #d9534f;">Low Stock Warning</h2>
          <p>The stock for product <strong>${product.name}</strong> has fallen below the threshold.</p>
          <ul>
            <li><strong>Product:</strong> ${product.name}</li>
            <li><strong>Current Stock:</strong> ${currentStock}</li>
            <li><strong>Threshold:</strong> ${product.lowStockThreshold || 'N/A'}</li>
          </ul>
          <p>Please restock soon.</p>
          <p><a href="${process.env.NEXT_PUBLIC_SERVER_URL}/admin/collections/products/${productId}">Manage Product</a></p>
        </div>
      `;

      // 4. Send Email
      await req.payload.sendEmail({
        to: recipient,
        subject: subject,
        html: html,
      });

      return { output: { sent: true, productId } };

    } catch (error: any) {
      throw new Error(`Failed to send low stock email: ${error.message}`);
    }
  },
};
