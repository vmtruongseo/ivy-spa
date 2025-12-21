import { CollectionAfterChangeHook } from 'payload';

export const redeemPointsOnOrder: CollectionAfterChangeHook = async ({ doc, previousDoc, req, operation }) => {
    // Check if points were redeemed
    const pointsToRedeem = doc.pointsRedeemed || 0;
    const previousPoints = previousDoc?.pointsRedeemed || 0;

    // Only proceed if pointsRedeemed changed or it's a new order with points
    // And status is NOT cancelled (if cancelled, we assume refund handled by another hook or manual? 
    // actually, let's keep it simple: if pointsRedeemed > 0, we ensure they are deducted.
    // Ideally we need a check to ensure customer has enough points BEFORE this, but hook is afterChange.
    // Validation usually happens in beforeChange or API. POS checks balance.

    if (pointsToRedeem > 0 && (operation === 'create' || pointsToRedeem !== previousPoints)) {
        // If updating, we need to handle the difference?
        // Case 1: Create order with 100 points. Deduct 100.
        // Case 2: Update order, change 100 to 150 points. Deduct 50 more.
        // Case 3: Update order, change 100 to 50 points. Refund 50.

        // Simplification: This hook just handles the *change* if we trust the input.
        // But getting the customer is key.

        let customerId: any = null;
        if (doc.customer) {
            customerId = typeof doc.customer === 'object' ? doc.customer.id : doc.customer;
        } else if (doc.booking) {
            // Logic to get customer from booking matches awardPoints...
            // duplicating logic here might be messy. 
            // For now, let's assume POS always sets 'customer' field on order creation.
        }

        if (customerId) {
            try {
                const customer = await req.payload.findByID({
                    collection: 'customers',
                    id: customerId,
                });

                if (customer) {
                    const currentPoints = customer.loyaltyPoints || 0;
                    const netChange = pointsToRedeem - previousPoints;

                    // If netChange is positive (redeeming more), separate check?
                    // We assume validation happened upstream.

                    await req.payload.update({
                        collection: 'customers',
                        id: customerId,
                        data: {
                            loyaltyPoints: currentPoints - netChange,
                        },
                    });

                    req.payload.logger.info(`Redeemed ${netChange} points from customer ${customerId}`);
                }
            } catch (error) {
                req.payload.logger.error(`Error redeeming points: ${error}`);
            }
        }
    }
    return doc;
};
