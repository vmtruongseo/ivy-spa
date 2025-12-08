import { CollectionAfterChangeHook } from 'payload';

export const deductPackageSession: CollectionAfterChangeHook = async ({ doc, previousDoc, req, operation }) => {
  // Only run if status changed to completed
  if (doc.status === 'completed' && (operation === 'create' || previousDoc?.status !== 'completed')) {
    
    if (!doc.redemptionMode || !doc.package) return doc;

    try {
        const packageId = typeof doc.package === 'object' ? doc.package.id : doc.package;
        
        const course = await req.payload.findByID({
            collection: 'treatment-courses',
            id: packageId,
        });

        if (!course) {
            req.payload.logger.warn(`Booking ${doc.id} marked as redemption but package ${packageId} not found.`);
            return doc;
        }

        // Check if unlimited
        const policy = (course as any).policy;
        if (policy === 'unlimited') {
            // Just increment completed count
            await req.payload.update({
                collection: 'treatment-courses',
                id: packageId,
                data: {
                    completedSessions: (course.completedSessions || 0) + 1,
                },
            });
            return doc;
        }

        // Deduct session
        // For now, we assume 1 booking = 1 session of the main service
        // In future, we might need to map booking service to package item
        
        const newCompleted = (course.completedSessions || 0) + 1;
        const total = course.totalSessions || 0;
        
        // Update status if finished
        const newStatus = newCompleted >= total ? 'completed' : 'active';

        await req.payload.update({
            collection: 'treatment-courses',
            id: packageId,
            data: {
                completedSessions: newCompleted,
                status: newStatus,
            },
        });

        req.payload.logger.info(`Deducted session from package ${packageId} for booking ${doc.id}`);

    } catch (error) {
        req.payload.logger.error(`Error deducting package session for booking ${doc.id}: ${error}`);
    }
  }
  return doc;
};
