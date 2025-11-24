import { TaskConfig } from 'payload';

interface SendBookingEmailInput {
  bookingId: string;
  type: 'confirmation' | 'aftercare';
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
        settings = { bookingConfirmation: { enabled: true }, afterCare: { enabled: true } };
      }

      // 3. Handle Logic based on Type
      if (type === 'confirmation') {
        if (settings?.bookingConfirmation?.enabled === false) {
            return { output: { sent: false, reason: 'Confirmation disabled in settings' } };
        }
        await sendConfirmationEmail(booking, req, settings);
      } else if (type === 'aftercare') {
        if (settings?.afterCare?.enabled === false) {
            return { output: { sent: false, reason: 'Aftercare disabled in settings' } };
        }
        await sendAftercareEmail(booking, req, settings);
      }

      return { output: { sent: true, type } };

    } catch (error: any) {
      throw new Error(`Failed to send email: ${error.message}`);
    }
  },
};

// --- Helper Functions ---

async function getInstructions(req: any, type: 'pre-treatment' | 'after-care', serviceIds: string[]) {
  const { docs: services } = await req.payload.find({
    collection: 'services',
    where: { id: { in: serviceIds } },
  });

  const categoryIds = services
    .map((s: any) => (typeof s.category === 'string' ? s.category : s.category?.id))
    .filter(Boolean);

  const { docs: instructions } = await req.payload.find({
    collection: 'treatment-instructions',
    where: {
      and: [
        { type: { equals: type } },
        {
          or: [
            { service: { in: serviceIds } },
            { category: { in: categoryIds } },
          ],
        },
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
          ${instructions.map((inst: any) => `<li><strong>${inst.title}</strong>: ${inst.description_text || ''}</li>`).join('')}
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
        <div>${inst.description_text || ''}</div>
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
}
