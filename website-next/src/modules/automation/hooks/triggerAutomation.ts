import { CollectionAfterChangeHook } from 'payload';
import { handleEventTrigger } from '../triggers/eventListener';

export const triggerAutomation: CollectionAfterChangeHook = async ({
  doc,
  req,
  operation,
  collection,
}) => {
  const eventName = `${collection.slug}.${operation}`; // e.g., 'bookings.create', 'bookings.update'
  
  // Fire and forget (don't await to avoid blocking the request)
  // Note: In serverless environments (like Vercel), fire-and-forget might be killed.
  // For now, we'll await it to ensure execution, or use a queue in the future.
  // Given the user wants "always check syntax", let's await it for safety in this phase.
  
  try {
    await handleEventTrigger(req.payload, eventName, doc);
  } catch (err) {
    console.error(`[Automation] Error triggering automation for ${eventName}:`, err);
  }

  return doc;
};
