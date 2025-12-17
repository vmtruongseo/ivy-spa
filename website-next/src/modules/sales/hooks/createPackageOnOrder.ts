import { CollectionAfterChangeHook } from 'payload';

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
           // If no customer (e.g. walk-in without profile), we can't create a wallet.
           // POS should enforce customer selection for package sales.
           if (!customerId) {
             payload.logger.warn(`Order ${doc.id} has no customer attached. Skipping package creation.`);
             continue;
           }

           const orderQty = item.quantity || 1;
           
           // Create separate course for each quantity unit
           for (let i = 0; i < orderQty; i++) {
               const validityDays = pkg.validityDays || 365;
               const endDate = new Date();
               endDate.setDate(endDate.getDate() + validityDays);

               const courseItems = pkg.items?.map((pi: any) => ({
                   item: pi.item,
                   total: pi.quantity,
                   remaining: pi.quantity
               })) || [];

               const totalSessions = courseItems.reduce((sum: number, i: any) => sum + i.total, 0);

               await payload.create({
                   collection: 'treatment-courses',
                   data: {
                       title: `${pkg.name} - ${new Date().toLocaleDateString('vi-VN')}`,
                       customer: customerId,
                       package: packageId,
                       status: 'active',
                       startDate: new Date().toISOString(),
                       endDate: endDate.toISOString(),
                       items: courseItems,
                       totalSessions: totalSessions,
                       completedSessions: 0,
                       policy: 'fixed',
                       notes: `Purchased via Order #${doc.id}`,
                       order: doc.id
                   } as any
               });
               
               payload.logger.info(`Created Treatment Course for package ${pkg.name} (Order ${doc.id})`);
           }
        }
      }
    }
  } catch (error) {
    payload.logger.error(`Error creating package on order: ${error}`);
  }

  return doc;
};
