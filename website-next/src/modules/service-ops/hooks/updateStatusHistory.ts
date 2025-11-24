import { CollectionBeforeChangeHook } from 'payload';

export const updateStatusHistory: CollectionBeforeChangeHook = async ({
  data,
  req,
  operation,
  originalDoc,
}) => {
  if (operation === 'create' || (operation === 'update' && data.status !== originalDoc.status)) {
    const newHistoryEntry = {
      status: data.status,
      timestamp: new Date().toISOString(),
      updatedBy: req.user ? req.user.id : null,
      notes: data.notes || '', // Optional: capture notes if provided during status change
    };

    const existingHistory = data.statusHistory || originalDoc?.statusHistory || [];
    
    data.statusHistory = [
      ...existingHistory,
      newHistoryEntry,
    ];
  }

  // Calculate Overtime when status changes to 'completed'
  if (operation === 'update' && data.status === 'completed' && originalDoc.status !== 'completed') {
    try {
      // Find 'in-service' timestamp
      const history = data.statusHistory || originalDoc.statusHistory || [];
      const startEntry = history.find((h: any) => h.status === 'in-service');
      
      if (startEntry) {
        const startTime = new Date(startEntry.timestamp);
        const endTime = new Date();
        const actualDuration = (endTime.getTime() - startTime.getTime()) / 60000; // minutes

        // Get planned duration
        let plannedDuration = 0;
        if (data.service) {
            // If service is an ID array (from frontend update), we might need to fetch it.
            // But usually in beforeChange, if it's not populated, it's an ID.
            // For simplicity, we assume we need to fetch if it's not an object with duration.
            // However, fetching inside a hook can be tricky if not careful.
            // Let's try to use the originalDoc service if data.service is just IDs.
            
            // NOTE: This is a simplified calculation. For accurate multi-service duration, 
            // we should fetch the services.
            const serviceIds = Array.isArray(data.service) ? data.service : [data.service];
            
            const { docs: services } = await req.payload.find({
                collection: 'services',
                where: { id: { in: serviceIds } },
            });
            
            plannedDuration = services.reduce((acc: number, s: any) => acc + (s.duration || 0), 0);
        }

        if (plannedDuration > 0) {
            const overtime = Math.max(0, Math.ceil(actualDuration - plannedDuration));
            data.overtimeMinutes = overtime;
        }
      }
    } catch (error) {
      req.payload.logger.error(`Failed to calculate overtime for booking ${originalDoc.id}: ${error}`);
    }
  }

  return data;
};
