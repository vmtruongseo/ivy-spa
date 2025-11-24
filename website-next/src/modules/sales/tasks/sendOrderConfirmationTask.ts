import { TaskConfig } from 'payload';
import { NotificationService } from '../../core/services/NotificationService';

interface SendOrderConfirmationInput {
  orderId: string;
}

export const sendOrderConfirmationTask: TaskConfig = {
  slug: 'sendOrderConfirmation',
  inputSchema: [
    {
      name: 'orderId',
      type: 'text',
      required: true,
    },
  ],
  handler: async ({ input, req }) => {
    const { orderId } = input as SendOrderConfirmationInput;

    try {
      // 1. Fetch Order
      const order = await req.payload.findByID({
        collection: 'orders',
        id: orderId,
        depth: 2, // Fetch related products/services
      });

      if (!order) {
        return { output: { sent: false, reason: 'Order not found' } };
      }

      // 2. Get Customer Email & User ID
      let email = '';
      let customerName = 'Customer';
      let userId = '';

      // Order uses customerInfo for both guest and registered users
      if (order.customerInfo) {
        email = order.customerInfo.email || '';
        customerName = order.customerInfo.fullName || 'Customer';
        if (order.customerInfo.user) {
            userId = typeof order.customerInfo.user === 'object' ? order.customerInfo.user.id : order.customerInfo.user;
        }
      }

      // Send Push Notification if User ID exists
      if (userId) {
          try {
              const notificationService = new NotificationService(req.payload);
              await notificationService.send(
                  'Order Confirmed! ✅',
                  `Your order #${order.id.slice(-6).toUpperCase()} has been confirmed. Total: ${new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(order.total)}`,
                  'transactional',
                  { userIds: [userId] },
                  { url: `/account/orders` }
              );
          } catch (pushError) {
              req.payload.logger.error(`Failed to send push notification for order ${order.id}: ${pushError}`);
          }
      }

      if (!email) {
        return { output: { sent: false, reason: 'Customer email not found' } };
      }
// ...existing code...

      // 3. Fetch Settings
      let settings;
      try {
        settings = await req.payload.findGlobal({
          slug: 'notification-settings',
        });
      } catch (e) {
        settings = { orderConfirmation: { enabled: true, subject: 'Order Confirmation - IVY Beauty & Spa' } };
      }

      if (settings?.orderConfirmation?.enabled === false) {
        return { output: { sent: false, reason: 'Order confirmation disabled in settings' } };
      }

      // 4. Construct Email Content
      const subject = settings?.orderConfirmation?.subject || 'Order Confirmation - IVY Beauty & Spa';
      
      const itemsHtml = order.items?.map((item: any) => {
        const name = item.product?.name || item.service?.name?.vi || item.service?.name || 'Item';
        const price = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(item.price);
        return `
          <tr>
            <td style="padding: 8px; border-bottom: 1px solid #eee;">${name}</td>
            <td style="padding: 8px; border-bottom: 1px solid #eee;">x${item.quantity}</td>
            <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: right;">${price}</td>
          </tr>
        `;
      }).join('');

      const totalFormatted = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(order.total);

      const html = `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #0ABAB5;">Thank You for Your Order!</h1>
          <p>Hi ${customerName},</p>
          <p>We have received your order <strong>#${order.id.slice(-6).toUpperCase()}</strong>.</p>
          
          <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
            <thead>
              <tr style="background: #f9f9f9;">
                <th style="padding: 8px; text-align: left;">Item</th>
                <th style="padding: 8px; text-align: left;">Qty</th>
                <th style="padding: 8px; text-align: right;">Price</th>
              </tr>
            </thead>
            <tbody>
              ${itemsHtml}
            </tbody>
            <tfoot>
              <tr>
                <td colspan="2" style="padding: 8px; text-align: right; font-weight: bold;">Total:</td>
                <td style="padding: 8px; text-align: right; font-weight: bold; color: #0ABAB5;">${totalFormatted}</td>
              </tr>
            </tfoot>
          </table>

          <p>You can track your order status <a href="${process.env.NEXT_PUBLIC_SERVER_URL}/track-order">here</a>.</p>
          
          <p>Best regards,<br>IVY Beauty & Spa Team</p>
        </div>
      `;

      // 5. Send Email
      await req.payload.sendEmail({
        to: email,
        subject: subject,
        html: html,
      });

      return { output: { sent: true, orderId } };

    } catch (error: any) {
      throw new Error(`Failed to send order confirmation: ${error.message}`);
    }
  },
};
