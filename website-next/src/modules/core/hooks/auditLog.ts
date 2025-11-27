import { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload';

export const auditLogAfterChange: CollectionAfterChangeHook = async ({
  doc,
  req,
  operation,
  collection,
}) => {
  if (!req.user) return doc;

  try {
    await req.payload.create({
      collection: 'audit-logs' as any,
      data: {
        action: operation,
        collectionName: collection.slug,
        documentId: doc.id,
        user: req.user.id,
        changes: doc, // In a real app, we might diff 'previousDoc' and 'doc'
        ip: req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip'),
      },
    });
  } catch (error) {
    console.error('Audit Log Error:', error);
  }

  return doc;
};

export const auditLogAfterDelete: CollectionAfterDeleteHook = async ({
  doc,
  req,
  collection,
}) => {
  if (!req.user) return doc;

  try {
    await req.payload.create({
      collection: 'audit-logs' as any,
      data: {
        action: 'delete',
        collectionName: collection.slug,
        documentId: doc.id,
        user: req.user.id,
        changes: doc,
        ip: req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip'),
      },
    });
  } catch (error) {
    console.error('Audit Log Error:', error);
  }

  return doc;
};
