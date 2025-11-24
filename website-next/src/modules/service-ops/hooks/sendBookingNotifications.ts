import { CollectionAfterChangeHook } from 'payload';

export const sendBookingNotifications: CollectionAfterChangeHook = async ({
  doc,
  req,
  previousDoc,
  operation,
}) => {
  const { payload } = req;

  try {
    // 1. New Booking -> Notify Staff (Manager/Receptionist)
    if (operation === 'create') {
      await payload.create({
        collection: 'notifications',
        data: {
          title: 'New Booking Received 📅',
          body: `New booking from ${doc.customer?.name || 'Guest'} for ${new Date(doc.startTime).toLocaleString()}`,
          type: 'transactional',
          targetType: 'role',
          targetRoles: ['manager', 'receptionist'],
          status: 'sent',
          sentAt: new Date().toISOString(),
        },
      });
    }

    if (operation === 'update') {
      // 2. Status Change -> Notify Customer
      if (doc.status !== previousDoc.status && doc.customer?.user) {
        let title = 'Booking Update';
        let body = `Your booking status has been updated to: ${doc.status}`;

        if (doc.status === 'confirmed') {
          title = 'Booking Confirmed! ✅';
          body = `Your appointment for ${new Date(doc.startTime).toLocaleString()} is confirmed. See you soon!`;
        } else if (doc.status === 'cancelled') {
          title = 'Booking Cancelled ❌';
          body = `Your appointment for ${new Date(doc.startTime).toLocaleString()} has been cancelled.`;
        } else if (doc.status === 'completed') {
          title = 'Thank You! ✨';
          body = `Thank you for visiting IVY Spa. We hope you enjoyed your treatment!`;
        }

        // Only send if we have a meaningful message
        if (['confirmed', 'cancelled', 'completed'].includes(doc.status)) {
            const userId = typeof doc.customer.user === 'object' ? doc.customer.user.id : doc.customer.user;
            
            await payload.create({
                collection: 'notifications',
                data: {
                title,
                body,
                type: 'transactional',
                targetType: 'user',
                targetUsers: [userId],
                status: 'sent',
                sentAt: new Date().toISOString(),
                },
            });
        }
      }

      // 3. Staff Assignment -> Notify Staff
      if (doc.staff && doc.staff !== previousDoc.staff) {
        const staffId = typeof doc.staff === 'object' ? doc.staff.id : doc.staff;

        // Fetch staff to get email
        const staffDoc = await payload.findByID({
          collection: 'staff',
          id: staffId,
        });

        if (staffDoc && staffDoc.email) {
          // Find User by email
          const users = await payload.find({
            collection: 'users',
            where: {
              email: {
                equals: staffDoc.email,
              },
            },
          });

          if (users.docs.length > 0) {
            const staffUser = users.docs[0];
            
            await payload.create({
              collection: 'notifications',
              data: {
                title: 'New Assignment 📅',
                body: `You have been assigned to a booking for ${doc.customer?.name} at ${new Date(doc.startTime).toLocaleString()}`,
                type: 'system',
                targetType: 'user',
                targetUsers: [staffUser.id],
                status: 'sent',
                sentAt: new Date().toISOString(),
              },
            });
          }
        }
      }
    }
  } catch (error) {
    payload.logger.error({ err: error }, 'Failed to send booking notifications');
  }
};
