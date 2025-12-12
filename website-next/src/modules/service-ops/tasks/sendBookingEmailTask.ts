import { TaskConfig } from 'payload';

interface SendBookingEmailInput {
  bookingId: string;
  type: 'confirmation' | 'aftercare' | 'review';
}

export const sendBookingEmailTask: TaskConfig = {
  slug: 'sendBookingEmail',
  inputSchema: [
    {
      name: 'bookingId',
      type: 'text',
      required: true,
    },
    {
      name: 'type',
      type: 'select',
      options: [
        { label: 'Confirmation', value: 'confirmation' },
        { label: 'Aftercare', value: 'aftercare' },
        { label: 'Review', value: 'review' },
      ],
      required: true,
    },
  ],
  handler: async ({ input, req }) => {
    const { bookingId, type } = input as SendBookingEmailInput;

    try {
      // 1. Fetch Booking
      const booking = await req.payload.findByID({
        collection: 'bookings',
        id: bookingId,
      });

      if (!booking || !booking.customer?.email) {
        return { output: { sent: false, reason: 'Booking or email not found' } };
      }

      // 2. Fetch Settings
      let settings;
      try {
        settings = await req.payload.findGlobal({
          slug: 'notification-settings',
        });
      } catch (e) {
        settings = { 
            bookingConfirmation: { enabled: true }, 
            afterCare: { enabled: true },
            serviceReview: { enabled: true }
        };
      }

      // 3. Handle Logic based on Type
      if (type === 'confirmation') {
        if (settings?.bookingConfirmation?.enabled === false) {
            return { output: { sent: false, reason: 'Confirmation disabled in settings' } };
        }
        await sendConfirmationEmail(booking, req, settings);
        
        // Update sent status
        await req.payload.update({
            collection: 'bookings',
            id: booking.id,
            data: { preTreatmentSent: true }, // Assuming confirmation includes pre-treatment
        });

      } else if (type === 'aftercare') {
        if (settings?.afterCare?.enabled === false) {
            return { output: { sent: false, reason: 'Aftercare disabled in settings' } };
        }
        await sendAftercareEmail(booking, req, settings);
        
        // Update sent status
        await req.payload.update({
            collection: 'bookings',
            id: booking.id,
            data: { aftercareSent: true },
        });

      } else if (type === 'review') {
        if (settings?.serviceReview?.enabled === false) {
            return { output: { sent: false, reason: 'Review request disabled in settings' } };
        }
        await sendReviewEmail(booking, req, settings);
        
        // Update sent status (already done in sendReviewEmail but good to be explicit or consolidate)
        // Note: sendReviewEmail already updates reviewSent: true
      }

      return { output: { sent: true, type } };

    } catch (error: any) {
      throw new Error(`Failed to send email: ${error.message}`);
    }
  },
};

// --- Helper Functions ---

// Helper to send push notification if user is subscribed
async function sendPushNotification(req: any, userId: string, title: string, body: string, url?: string) {
    try {
        await req.payload.create({
            collection: 'notifications',
            data: {
                title,
                body,
                type: 'transactional',
                targetType: 'user',
                targetUsers: [userId],
                status: 'sent',
                sentAt: new Date().toISOString(),
                link: url
            },
        });
    } catch (error) {
        req.payload.logger.error(`Failed to send push notification to user ${userId}: ${error}`);
    }
}

// Helper to extract text from Lexical JSON
function extractTextFromLexical(content: any): string {
  if (!content || !content.root || !content.root.children) return '';
  
  return content.root.children.map((child: any) => {
    if (child.children) {
      return child.children.map((c: any) => c.text).join('');
    }
    return '';
  }).join('\n');
}

async function getInstructions(req: any, type: 'pre-treatment' | 'after-care', serviceIds: string[]) {
  const mappedType = type === 'after-care' ? 'post-treatment' : type;

  const { docs: instructions } = await req.payload.find({
    collection: 'instructions',
    where: {
      and: [
        { type: { equals: mappedType } },
        { relatedServices: { in: serviceIds } },
      ],
    },
  });
  
  return instructions;
}

async function sendConfirmationEmail(booking: any, req: any, settings: any) {
  let instructionsHtml = '';
  
  if (settings?.preTreatment?.enabled !== false) {
      const serviceIds = Array.isArray(booking.service) 
      ? booking.service.map((s: any) => typeof s === 'string' ? s : s.id)
      : [typeof booking.service === 'string' ? booking.service : booking.service.id];

      const instructions = await getInstructions(req, 'pre-treatment', serviceIds);

      if (instructions.length > 0) {
      instructionsHtml = `
          <h3>Pre-Treatment Instructions</h3>
          <p>Please follow these instructions before your appointment:</p>
          <ul>
          ${instructions.map((inst: any) => `<li><strong>${inst.title}</strong>: ${extractTextFromLexical(inst.content)}</li>`).join('')}
          </ul>
      `;
      }
  }

  const subject = settings?.bookingConfirmation?.subject || `Booking Confirmed - IVY Beauty & Spa`;

  await req.payload.sendEmail({
    to: booking.customer.email,
    subject: subject,
    html: `
      <h1>Your appointment is confirmed!</h1>
      <p>Dear ${booking.customer.name},</p>
      <p>We look forward to seeing you on <strong>${new Date(booking.startTime).toLocaleString()}</strong>.</p>
      ${instructionsHtml}
      <p>Location: ${booking.location?.name || 'IVY Beauty & Spa'}</p>
      <p>See you soon!</p>
    `,
  });
  req.payload.logger.info(`Confirmation email sent to ${booking.customer.email}`);

  // Send Push Notification
  if (booking.customer?.user) {
      const userId = typeof booking.customer.user === 'object' ? booking.customer.user.id : booking.customer.user;
      await sendPushNotification(req, userId, 'Booking Confirmed ✅', `Your appointment is confirmed for ${new Date(booking.startTime).toLocaleString()}`);
  }
}

async function sendAftercareEmail(booking: any, req: any, settings: any) {
  const serviceIds = Array.isArray(booking.service) 
    ? booking.service.map((s: any) => typeof s === 'string' ? s : s.id)
    : [typeof booking.service === 'string' ? booking.service : booking.service.id];

  const instructions = await getInstructions(req, 'after-care', serviceIds);

  if (instructions.length === 0) return; 

  let instructionsHtml = '';
  instructionsHtml = `
    <h3>Aftercare Instructions</h3>
    <p>To ensure the best results, please follow these guidelines:</p>
    ${instructions.map((inst: any) => `
      <div style="margin-bottom: 20px; padding: 15px; background-color: #f9f9f9; border-radius: 8px;">
        <h4 style="color: #0ABAB5; margin-top: 0;">${inst.title}</h4>
        <div>${extractTextFromLexical(inst.content)}</div>
      </div>
    `).join('')}
  `;

  const subject = settings?.afterCare?.subject || `Aftercare Instructions - IVY Beauty & Spa`;

  await req.payload.sendEmail({
    to: booking.customer.email,
    subject: subject,
    html: `
      <h1>Thank you for visiting IVY Beauty & Spa!</h1>
      <p>Dear ${booking.customer.name},</p>
      <p>We hope you enjoyed your treatment. Here are your personalized aftercare instructions:</p>
      ${instructionsHtml}
      <p>If you have any questions or concerns, please contact us immediately.</p>
    `,
  });
  req.payload.logger.info(`Aftercare email sent to ${booking.customer.email}`);

  // Send Push Notification
  if (booking.customer?.user) {
      const userId = typeof booking.customer.user === 'object' ? booking.customer.user.id : booking.customer.user;
      await sendPushNotification(req, userId, 'Aftercare Instructions 🌿', `We've sent aftercare instructions to your email.`);
  }
}

async function sendReviewEmail(booking: any, req: any, settings: any) {
  const subject = settings?.serviceReview?.subject || 'How was your experience at IVY Beauty & Spa?';
  
  const reviewLink = `${process.env.NEXT_PUBLIC_SERVER_URL}/reviews/new?bookingId=${booking.id}`;

  const html = `
    <div style="font-family: sans-serif; color: #333;">
      <h1>We value your feedback!</h1>
      <p>Hi ${booking.customer.name},</p>
      <p>Thank you for visiting IVY Beauty & Spa. We hope you enjoyed your service.</p>
      <p>Please take a moment to rate your experience:</p>
      <p>
        <a href="${reviewLink}" style="background-color: #0ABAB5; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Leave a Review</a>
      </p>
      <p>Best regards,<br>IVY Beauty & Spa Team</p>
    </div>
  `;

  await req.payload.sendEmail({
    to: booking.customer.email,
    subject,
    html,
  });
  
  // Update booking to mark review sent
  await req.payload.update({
    collection: 'bookings',
    id: booking.id,
    data: { reviewSent: true },
  });

  // Send Push Notification
  if (booking.customer?.user) {
      const userId = typeof booking.customer.user === 'object' ? booking.customer.user.id : booking.customer.user;
      await sendPushNotification(req, userId, 'Rate Your Experience ⭐', `How was your visit? Tap to leave a review.`, reviewLink);
  }
}
