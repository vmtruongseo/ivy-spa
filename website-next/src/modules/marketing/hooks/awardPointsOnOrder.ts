import { CollectionAfterChangeHook } from 'payload';

export const awardPointsOnOrder: CollectionAfterChangeHook = async ({ doc, previousDoc, req, operation }) => {
    // Only run if status changed to completed
    if (doc.status === 'completed' && (operation === 'create' || previousDoc?.status !== 'completed')) {

        // Check if there is a customer linked
        // The order might have customerInfo (object) or a link to a Customer doc?
        // In Orders.ts, there is 'customerInfo' (JSON/Group?) or 'booking' which has 'customer'.
        // Let's check Orders.ts again to see how customer is stored.
        // It seems Orders.ts has 'customerInfo' which is likely just a snapshot.
        // But we need to link it to a real Customer doc to award points.
        // If the order is linked to a Booking, the Booking has a Customer.
        // Or we should probably add a 'customer' relationship to Orders if it's not there.

        // Let's assume we look up the customer by phone number from customerInfo if no direct link exists,
        // or use the booking's customer.

        let customerId: any = null;

        // 1. Try to get from Booking
        if (doc.booking) {
            const bookingId = typeof doc.booking === 'object' ? doc.booking.id : doc.booking;
            try {
                const booking = await req.payload.findByID({
                    collection: 'bookings',
                    id: bookingId,
                });

                // Booking customer is a group { name, phone, email }
                if (booking && booking.customer && booking.customer.phone) {
                    // Look up customer by phone
                    const customers = await req.payload.find({
                        collection: 'customers',
                        where: {
                            phone: {
                                equals: booking.customer.phone,
                            },
                        },
                    });
                    if (customers.totalDocs > 0) {
                        customerId = customers.docs[0].id;
                    }
                }
            } catch (e) {
                // Ignore
            }
        }

        // 2. If not found, try to find customer by phone in customerInfo
        if (!customerId && doc.customerInfo?.phone) {
            const customers = await req.payload.find({
                collection: 'customers',
                where: {
                    phone: {
                        equals: doc.customerInfo.phone,
                    },
                },
            });
            if (customers.totalDocs > 0) {
                customerId = customers.docs[0].id;
            }
        }

        if (customerId) {
            try {
                const customer = await req.payload.findByID({
                    collection: 'customers',
                    id: customerId,
                });

                if (customer) {
                    // Calculate points: 1 point per $1 spent
                    const pointsEarned = Math.floor(doc.total);
                    const currentPoints = customer.loyaltyPoints || 0;

                    await req.payload.update({
                        collection: 'customers',
                        id: customerId,
                        data: {
                            loyaltyPoints: currentPoints + pointsEarned,
                        },
                    });

                    req.payload.logger.info(`Awarded ${pointsEarned} points to customer ${customerId}`);
                }
            } catch (error) {
                req.payload.logger.error(`Error awarding points: ${error}`);
            }
        }
    }
    return doc;
};
