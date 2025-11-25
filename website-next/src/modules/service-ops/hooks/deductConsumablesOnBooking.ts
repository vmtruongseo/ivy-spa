import { CollectionAfterChangeHook } from 'payload';

export const deductConsumablesOnBooking: CollectionAfterChangeHook = async ({ doc, previousDoc, req, operation }) => {
  // Only run if status changed to completed
  if (doc.status === 'completed' && (operation === 'create' || previousDoc?.status !== 'completed')) {
    
    if (!doc.service || !Array.isArray(doc.service)) return doc;
    if (!doc.location) {
        req.payload.logger.warn(`Booking ${doc.id} completed without location. Cannot deduct consumables.`);
        return doc;
    }

    const locationId = typeof doc.location === 'object' ? doc.location.id : doc.location;

    for (const serviceRef of doc.service) {
        try {
            const serviceId = typeof serviceRef === 'object' ? serviceRef.id : serviceRef;
            
            const service = await req.payload.findByID({
                collection: 'services',
                id: serviceId,
            });

            if (service.consumables && Array.isArray(service.consumables)) {
                for (const consumable of service.consumables) {
                    const inventoryItemId = typeof consumable.item === 'object' ? consumable.item.id : consumable.item;
                    const quantityToDeduct = consumable.quantity || 0;

                    if (quantityToDeduct > 0) {
                        // Find StockLevel
                        const { docs: stockLevels } = await req.payload.find({
                            collection: 'stock-levels',
                            where: {
                                and: [
                                    { location: { equals: locationId } },
                                    { item: { equals: inventoryItemId } }
                                ]
                            },
                            limit: 1,
                        });

                        if (stockLevels.length > 0) {
                            const stockLevel = stockLevels[0];
                            const newQuantity = (stockLevel.quantity || 0) - quantityToDeduct;

                            await req.payload.update({
                                collection: 'stock-levels',
                                id: stockLevel.id,
                                data: { quantity: newQuantity },
                            });
                        } else {
                             await req.payload.create({
                                collection: 'stock-levels',
                                data: {
                                    location: locationId,
                                    item: inventoryItemId,
                                    quantity: -quantityToDeduct,
                                    minThreshold: 10,
                                },
                            });
                        }
                    }
                }
            }
        } catch (error) {
            req.payload.logger.error(`Error deducting consumables for booking service: ${error}`);
        }
    }
  }
  return doc;
};
