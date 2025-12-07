import { CollectionAfterChangeHook } from 'payload';
import { createCourseFromOrder } from '../../emr/services/packageService';

export const createPackageOnOrder: CollectionAfterChangeHook = async ({
  doc, // The full order document
  previousDoc, // The document before update
  operation, // 'create' or 'update'
  req: { payload }, // Payload instance
}) => {
  // Only run if status changed to 'completed' OR it's a new completed order
  const isCompleted = doc.status === 'completed';
  const wasCompleted = previousDoc?.status === 'completed';

  if (!isCompleted || (operation === 'update' && wasCompleted)) {
    return doc;
  }

  try {
    // Iterate through order items
    if (doc.items && Array.isArray(doc.items)) {
      for (const item of doc.items) {
        // Handle 'package' type
        if (item.type === 'package' && item.package) {
           const packageId = typeof item.package === 'object' ? item.package.id : item.package;
           const pkg = await payload.findByID({ collection: 'packages' as any, id: packageId });
           
           if (!pkg) continue;

           const customerId = typeof doc.customer === 'object' ? doc.customer.id : doc.customer;
           if (!customerId) {
             console.warn(`Order ${doc.id} has no customer attached. Skipping package creation.`);
             continue;
           }

           const orderQty = item.quantity || 1;
           
           // Calculate End Date
           const validityDays = pkg.validityDays || 365;
           const endDate = new Date();
           endDate.setDate(endDate.getDate() + validityDays);

           // Loop through package items
           if (pkg.items && Array.isArray(pkg.items)) {
             for (const pkgItem of pkg.items) {
               // Only create courses for SERVICES
               if (pkgItem.item && pkgItem.item.relationTo === 'services') {
                 const serviceId = typeof pkgItem.item.value === 'object' ? pkgItem.item.value.id : pkgItem.item.value;
                 const service = await payload.findByID({ collection: 'services', id: serviceId });
                 
                 const totalSessions = (pkgItem.quantity || 1) * orderQty;
                 
                 await createCourseFromOrder({
                   payload,
                   customerId,
                   serviceId: serviceId,
                   orderId: doc.id,
                   sessionCount: totalSessions,
                   classification: (service as any).classification || 'wellness',
                   title: `${pkg.name} - ${service.name}`,
                   policy: 'fixed',
                   isOutcomeBased: pkg.isOutcomeBased,
                   payoutStatus: pkg.isOutcomeBased ? 'held' : 'released',
                   endDate: endDate.toISOString(),
                 });
               }
             }
           }
        }
      }
    }
  } catch (error) {
    console.error('Error creating package from order:', error);
  }
  return doc;
};
