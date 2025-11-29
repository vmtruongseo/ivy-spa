import { CollectionAfterChangeHook } from 'payload';
import { ensureCustomerExists } from '../../crm/utils/ensureCustomerExists';

export const syncCustomerFromBooking: CollectionAfterChangeHook = async ({
  doc,
  req: { payload },
  operation,
}) => {
  if (operation === 'create' || operation === 'update') {
    if (doc.customer && doc.customer.phone) {
      await ensureCustomerExists(payload, {
        fullName: doc.customer.name,
        phone: doc.customer.phone,
        email: doc.customer.email,
        user: doc.customer.user,
      });
    }
  }
  return doc;
};
