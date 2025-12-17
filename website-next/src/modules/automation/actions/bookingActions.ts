import { registerAction } from '../registry/ActionRegistry';

export function registerBookingActions() {
    registerAction('booking.update_status', async ({ payload, trigger, input }) => {
        const bookingId = input.bookingId || trigger.payload?.id;
        const newStatus = input.status;

        if (!bookingId) {
            throw new Error('Booking ID is required (either in input or trigger payload)');
        }
        if (!newStatus) {
            throw new Error('Status is required');
        }

        console.log(`[Automation] Updating booking ${bookingId} to status: ${newStatus}`);

        const updatedBooking = await payload.update({
            collection: 'bookings',
            id: bookingId,
            data: {
                status: newStatus,
            },
        });

        return { success: true, bookingId, status: updatedBooking.status };
    });
}
