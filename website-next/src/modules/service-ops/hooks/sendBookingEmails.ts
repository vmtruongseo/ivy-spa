import { CollectionAfterChangeHook } from 'payload';

export const sendBookingEmails: CollectionAfterChangeHook = async ({
  doc, // full document data
  req, // full express request
  previousDoc, // document data before updating the collection
  operation, // name of the operation ie. 'create', 'update'
}) => {
  if (operation === 'update') {
    // 1. Status changed to CONFIRMED -> Send Confirmation + Pre-Treatment
    if (doc.status === 'confirmed' && previousDoc.status !== 'confirmed') {
      await sendConfirmationEmail(doc, req);
    }

    // 2. Status changed to COMPLETED -> Send Aftercare
    if (doc.status === 'completed' && previousDoc.status !== 'completed') {
      await sendAftercareEmail(doc, req);
    }
  }
};

async function getInstructions(req: any, type: 'pre-treatment' | 'after-care', serviceIds: string[]) {
  // 1. Get services to find their categories
  const { docs: services } = await req.payload.find({
    collection: 'services',
    where: { id: { in: serviceIds } },
  });

  const categoryIds = services
    .map((s: any) => (typeof s.category === 'string' ? s.category : s.category?.id))
    .filter(Boolean);

  // 2. Find instructions matching Service OR Category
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

async function sendConfirmationEmail(booking: any, req: any) {
  if (!booking.customer?.email) return;

  try {
    // Fetch Pre-Treatment Instructions
    const serviceIds = Array.isArray(booking.service) 
      ? booking.service.map((s: any) => typeof s === 'string' ? s : s.id)
      : [typeof booking.service === 'string' ? booking.service : booking.service.id];

    const instructions = await getInstructions(req, 'pre-treatment', serviceIds);

    let instructionsHtml = '';
    if (instructions.length > 0) {
      instructionsHtml = `
        <h3>Pre-Treatment Instructions</h3>
        <p>Please follow these instructions before your appointment:</p>
        <ul>
          ${instructions.map((inst: any) => `<li><strong>${inst.title}</strong>: ${JSON.stringify(inst.description)}</li>`).join('')}
        </ul>
      `;
    }

    await req.payload.sendEmail({
      to: booking.customer.email,
      subject: `Booking Confirmed - IVY Beauty & Spa`,
      html: `
        <h1>Your appointment is confirmed!</h1>
        <p>Dear ${booking.customer.name},</p>
        <p>We look forward to seeing you on <strong>${new Date(booking.startTime).toLocaleString()}</strong>.</p>
        ${instructionsHtml}
        <p>Location: ${booking.location?.name || 'IVY Beauty & Spa'}</p>
        <p>See you soon!</p>
      `,
    });
    console.log(`Confirmation email sent to ${booking.customer.email}`);
  } catch (err) {
    console.error('Failed to send confirmation email:', err);
  }
}

async function sendAftercareEmail(booking: any, req: any) {
  if (!booking.customer?.email) return;

  try {
    // Fetch Aftercare Instructions
    const serviceIds = Array.isArray(booking.service) 
      ? booking.service.map((s: any) => typeof s === 'string' ? s : s.id)
      : [typeof booking.service === 'string' ? booking.service : booking.service.id];

    const instructions = await getInstructions(req, 'after-care', serviceIds);

    if (instructions.length === 0) return; // No aftercare needed

    let instructionsHtml = '';
    instructionsHtml = `
      <h3>Aftercare Instructions</h3>
      <p>To ensure the best results, please follow these guidelines:</p>
      ${instructions.map((inst: any) => `
        <div style="margin-bottom: 20px; padding: 15px; background-color: #f9f9f9; border-radius: 8px;">
          <h4 style="color: #0ABAB5; margin-top: 0;">${inst.title}</h4>
          <div>${JSON.stringify(inst.description)}</div>
        </div>
      `).join('')}
    `;

    await req.payload.sendEmail({
      to: booking.customer.email,
      subject: `Aftercare Instructions - IVY Beauty & Spa`,
      html: `
        <h1>Thank you for visiting IVY Beauty & Spa!</h1>
        <p>Dear ${booking.customer.name},</p>
        <p>We hope you enjoyed your treatment. Here are your personalized aftercare instructions:</p>
        ${instructionsHtml}
        <p>If you have any questions or concerns, please contact us immediately.</p>
      `,
    });
    console.log(`Aftercare email sent to ${booking.customer.email}`);
  } catch (err) {
    console.error('Failed to send aftercare email:', err);
  }
}
