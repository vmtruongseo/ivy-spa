import { CollectionAfterChangeHook } from 'payload';
import { ensureCustomerExists } from '@/modules/crm/utils/ensureCustomerExists';

export const syncCustomerFromOrder: CollectionAfterChangeHook = async ({
  doc,
  req: { payload },
  operation,
}) => {
  if (operation === 'create' || operation === 'update') {
    // If order has customer info (guest checkout or POS), ensure they exist in CRM
    if (doc.customerInfo && doc.customerInfo.phone) {
      try {
        const customer = await ensureCustomerExists(payload, {
          fullName: doc.customerInfo.fullName,
          phone: doc.customerInfo.phone,
          email: doc.customerInfo.email,
          user: doc.customerInfo.user,
        });

        // If the order doesn't have the customer link yet, update it
        const currentCustomerId = typeof doc.customer === 'object' && doc.customer ? doc.customer.id : doc.customer;

        if (customer && (!currentCustomerId || currentCustomerId !== customer.id)) {
          await payload.update({
            collection: 'orders',
            id: doc.id,
            data: {
              customer: customer.id,
            },
          });
        }
      } catch (error) {
        console.error('Error syncing customer from order:', error);
      }
    }
  }

  return doc;
};
