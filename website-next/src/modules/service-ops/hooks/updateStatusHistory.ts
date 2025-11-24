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

  return data;
};
