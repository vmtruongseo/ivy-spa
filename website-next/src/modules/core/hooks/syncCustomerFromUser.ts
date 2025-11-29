import { CollectionAfterChangeHook } from 'payload';
import { ensureCustomerExists } from '../../crm/utils/ensureCustomerExists';

export const syncCustomerFromUser: CollectionAfterChangeHook = async ({
  doc,
  req: { payload },
  operation,
}) => {
  if (operation === 'create' || operation === 'update') {
    if (doc.phone) {
      await ensureCustomerExists(payload, {
        fullName: doc.name || doc.email || 'User',
        phone: doc.phone,
        email: doc.email,
        user: doc.id,
      });
    }
  }
  return doc;
};
