import { TaskConfig } from 'payload';

interface SendBookingEmailInput {
  bookingId: string;
  type: 'confirmation' | 'aftercare' | 'review' | 'reminder-24h' | 'reminder-3h' | 'consent-copy';
  signedConsentId?: string;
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
        { label: 'Reminder (24h)', value: 'reminder-24h' },
        { label: 'Reminder (3h)', value: 'reminder-3h' },
        { label: 'Consent Copy', value: 'consent-copy' },
      ],
      required: true,
    },
    {
      name: 'signedConsentId',
      type: 'text',
      required: false,
    },
  ],
  handler: async ({ input, req }) => {
    const { bookingId, type, signedConsentId } = input as SendBookingEmailInput;

    try {
      // 0. Fetch Global Settings (Notification Settings)
      const settings = await req.payload.findGlobal({
        slug: 'notification-settings',
      });

      // 1. Fetch Booking
      const booking = await req.payload.findByID({
        collection: 'bookings',
        id: bookingId,
        depth: 2,
      });

      if (!booking || !booking.customer?.email) {
        return { output: { sent: false, reason: 'Booking or email not found' } };
      }

      // --- New Handler for Consent Copy ---
      if (type === 'consent-copy') {
        if (settings.consentFormCopy?.enabled === false) {
          return { output: { sent: false, reason: 'Consent copy disabled in settings' } };
        }

        if (!signedConsentId) {
          return { output: { sent: false, reason: 'Missing signedConsentId' } };
        }

        const signedConsent = await req.payload.findByID({
          collection: 'signed-consents',
          id: signedConsentId,
        });

        // Use Template from Settings
        const subject = settings.consentFormCopy?.subject || 'Your Signed Consent Form';
        let contentHtml = convertLexicalToHtml(settings.consentFormCopy?.content);

        // Add Consent Content Snapshot
        const consentSnapshot = extractTextFromLexical(signedConsent.contentSnapshot);
        // Basic formatting for the snapshot if it's plain text or we can try to render it nicer
        // But extractTextFromLexical returns plain text. 
        // Best to convert snapshot to HTML if possible, but for now we append as pre-formatted or new paragraphs.

        // Actually, let's use a simpler approach for the snapshot:
        // If contentSnapshot is Lexical, convert it to HTML using our helper
        const snapshotHtml = convertLexicalToHtml(signedConsent.contentSnapshot);

        contentHtml += `
          <div style="margin-top: 20px; border-top: 1px solid #eee; padding-top: 20px;">
            <h3 style="color: #2B2C28;">Signed Consent Details</h3>
            <div style="background: #f9f9f9; padding: 15px; border-radius: 5px;">
               ${snapshotHtml}
            </div>
            <p style="font-size: 12px; color: #888; margin-top: 10px;">
              Signed on: ${new Date(signedConsent.signedAt).toLocaleString()}<br/>
              Ref: ${signedConsent.id}
            </p>
          </div>
        `;

        // Process Placeholders
        const generalSettings = await req.payload.findGlobal({ slug: 'general-settings' });
        const data = getBookingData(booking, generalSettings);
        const finalHtml = getEmailTemplate(processTemplate(contentHtml, data), generalSettings);

        await req.payload.sendEmail({
          to: booking.customer.email,
          subject: subject,
          html: finalHtml,
        });

        return { output: { sent: true, type: 'consent-copy' } };
      }

      // ... Existing Logic for other types ...
      // 2. Determine Trigger Event
      let triggerEvent = '';
      switch (type) {
        case 'confirmation': triggerEvent = 'booking-confirmation'; break;
        case 'aftercare': triggerEvent = 'booking-completed'; break;
        case 'review': triggerEvent = 'review-request'; break;
        case 'reminder-24h': triggerEvent = 'booking-reminder-24h'; break;
        case 'reminder-3h': triggerEvent = 'booking-reminder-3h'; break;
      }

      // 3. Fetch Template with Priority (Service > Category > Global)

      // Extract Service and Category IDs
      const serviceIds = Array.isArray(booking.service)
        ? booking.service.map((s: any) => typeof s === 'string' ? s : s.id)
        : [typeof booking.service === 'string' ? booking.service : (booking.service as any).id];

      const categoryIds = Array.isArray(booking.service)
        ? booking.service.map((s: any) => typeof s === 'object' && s.category ? (typeof s.category === 'string' ? s.category : s.category.id) : null).filter(Boolean)
        : [typeof booking.service === 'object' && (booking.service as any).category ? (typeof (booking.service as any).category === 'string' ? (booking.service as any).category : (booking.service as any).category.id) : null].filter(Boolean);

      let template: any = null;

      // Priority 1: Specific Service Template
      if (serviceIds.length > 0) {
        const { docs: serviceTemplates } = await req.payload.find({
          collection: 'notification-templates',
          where: {
            and: [
              { triggerEvent: { equals: triggerEvent } },
              { active: { equals: true } },
              { applyTo: { equals: 'service' } },
              { relatedServices: { in: serviceIds } }
            ]
          },
          limit: 1,
        });
        if (serviceTemplates.length > 0) template = serviceTemplates[0];
      }

      // Priority 2: Category Template
      if (!template && categoryIds.length > 0) {
        const { docs: categoryTemplates } = await req.payload.find({
          collection: 'notification-templates',
          where: {
            and: [
              { triggerEvent: { equals: triggerEvent } },
              { active: { equals: true } },
              { applyTo: { equals: 'category' } },
              { relatedCategories: { in: categoryIds } }
            ]
          },
          limit: 1,
        });
        if (categoryTemplates.length > 0) template = categoryTemplates[0];
      }

      // Priority 3: Global Template
      if (!template) {
        const { docs: globalTemplates } = await req.payload.find({
          collection: 'notification-templates',
          where: {
            and: [
              { triggerEvent: { equals: triggerEvent } },
              { active: { equals: true } },
              { applyTo: { equals: 'global' } }
            ]
          },
          limit: 1,
        });
        if (globalTemplates.length > 0) template = globalTemplates[0];
      }

      // Fallback to Default Template if none found
      if (!template) {
        req.payload.logger.warn(`No active template found for trigger: ${triggerEvent}. Using default fallback.`);
        template = getDefaultTemplate(triggerEvent);
      }

      if (!template) {
        return { output: { sent: false, reason: `No template or default found for trigger: ${triggerEvent}` } };
      }

      // 4. Send Notifications based on Template Channels
      const channels = template.channels || [];
      const results: string[] = [];

      // Fetch General Settings for Contact Info
      const generalSettings = await req.payload.findGlobal({
        slug: 'general-settings',
      });

      // Email Channel
      if (channels.includes('email') && template.email) {
        await sendEmail(booking, req, template, generalSettings);
        results.push('email');
      }

      // SMS Channel (Placeholder)
      if (channels.includes('sms') && template.sms) {
        // await sendSMS(booking, req, template, generalSettings);
        results.push('sms');
      }

      // Push Channel
      if (channels.includes('push') && template.push && booking.customer?.user) {
        const userId = typeof booking.customer.user === 'string' ? booking.customer.user : booking.customer.user.id;
        const data = getBookingData(booking, generalSettings);
        const title = processTemplate(template.push.title || '', data);
        const body = processTemplate(template.push.content || '', data);
        await sendPushNotification(req, userId, title, body);
        results.push('push');
      }

      // 5. Update Booking Status Flags
      const updateData: any = {};
      if (type === 'confirmation') updateData.preTreatmentSent = true;
      if (type === 'aftercare') updateData.aftercareSent = true;
      if (type === 'review') updateData.reviewSent = true;
      if (type === 'reminder-24h') updateData.reminder24hSent = true;
      if (type === 'reminder-3h') updateData.reminder3hSent = true;

      if (Object.keys(updateData).length > 0) {
        await req.payload.update({
          collection: 'bookings',
          id: booking.id,
          data: updateData,
        });
      }

      return { output: { sent: true, channels: results } };

    } catch (error: any) {
      req.payload.logger.error(`Failed to send notification: ${error.message}`);
      throw new Error(`Failed to send notification: ${error.message}`);
    }
  },
};

// --- Helper Functions ---

function getDefaultTemplate(triggerEvent: string): any {
  const defaults: Record<string, any> = {
    'booking-confirmation': {
      triggerEvent: 'booking-confirmation',
      channels: ['email', 'push'],
      email: {
        subject: 'Booking Confirmed - IVY Beauty & Spa',
        content: { root: { children: [{ type: 'paragraph', children: [{ type: 'text', text: 'Dear {{customerName}}, your appointment for {{serviceName}} at {{startTime}} is confirmed.' }] }] } }
      },
      push: {
        title: 'Booking Confirmed ✅',
        content: 'Your appointment for {{serviceName}} is confirmed.'
      }
    },
    'booking-completed': {
      triggerEvent: 'booking-completed',
      channels: ['email', 'push'],
      email: {
        subject: 'Thank you for visiting IVY Beauty & Spa',
        content: { root: { children: [{ type: 'paragraph', children: [{ type: 'text', text: 'Hi {{customerName}}, thank you for visiting! Please check below for aftercare instructions.' }] }] } }
      },
      push: {
        title: 'Thank You! 🌸',
        content: 'Thanks for visiting! Check your email for aftercare instructions.'
      }
    },
    'review-request': {
      triggerEvent: 'review-request',
      channels: ['email', 'push'],
      email: {
        subject: 'How was your experience?',
        content: { root: { children: [{ type: 'paragraph', children: [{ type: 'text', text: 'Hi {{customerName}}, we would love to hear your feedback. Please click the link below to review your experience.' }] }] } }
      },
      push: {
        title: 'Rate Your Experience ⭐',
        content: 'How was your visit? Tap to leave a review.'
      }
    },
    'booking-reminder-24h': {
      triggerEvent: 'booking-reminder-24h',
      channels: ['email', 'push'],
      email: {
        subject: 'Appointment Reminder (24h)',
        content: { root: { children: [{ type: 'paragraph', children: [{ type: 'text', text: 'Hi {{customerName}}, this is a reminder for your appointment tomorrow at {{startTime}}.' }] }] } }
      },
      push: {
        title: 'Appointment Tomorrow ⏰',
        content: 'Reminder: You have an appointment tomorrow at {{startTime}}'
      }
    },
    'booking-reminder-3h': {
      triggerEvent: 'booking-reminder-3h',
      channels: ['email', 'push'],
      email: {
        subject: 'Appointment Reminder (3h)',
        content: { root: { children: [{ type: 'paragraph', children: [{ type: 'text', text: 'Hi {{customerName}}, your appointment is in 3 hours at {{startTime}}.' }] }] } }
      },
      push: {
        title: 'Appointment Soon ⏰',
        content: 'Reminder: Your appointment is in 3 hours at {{startTime}}'
      }
    }
  };

  return defaults[triggerEvent] || null;
}

function getBookingData(booking: any, generalSettings?: any): Record<string, string> {
  const serviceName = Array.isArray(booking.service)
    ? booking.service.map((s: any) => s.name).join(', ')
    : booking.service?.name || 'Service';

  const locationName = typeof booking.location === 'object' ? booking.location?.name : 'IVY Spa';
  const locationAddress = typeof booking.location === 'object' ? booking.location?.address : generalSettings?.address || '';
  const startTime = new Date(booking.startTime).toLocaleString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: 'numeric', minute: 'numeric'
  });

  return {
    customerName: booking.customer?.name || 'Customer',
    serviceName: serviceName,
    startTime: startTime,
    locationName: locationName,
    locationAddress: locationAddress,
    phone: generalSettings?.phoneNumber || '',
    hotline: generalSettings?.phoneNumber || '',
    supportEmail: generalSettings?.supportEmail || '',
    bookingId: booking.id,
    reviewLink: `${process.env.NEXT_PUBLIC_SERVER_URL}/review/${booking.id}`,
  };
}

async function sendEmail(booking: any, req: any, template: any, generalSettings?: any) {
  const data = getBookingData(booking, generalSettings);
  const subject = processTemplate(template.email.subject || 'Notification', data);

  let contentHtml = convertLexicalToHtml(template.email.content);
  contentHtml = processTemplate(contentHtml, data);

  // Append Instructions if applicable (Confirmation/Aftercare)
  if (template.triggerEvent === 'booking-confirmation') {
    const instructions = await getInstructions(req, 'pre-treatment', booking);
    if (instructions) contentHtml += instructions;
  } else if (template.triggerEvent === 'booking-completed') {
    const instructions = await getInstructions(req, 'post-treatment', booking);
    if (instructions) contentHtml += instructions;
  }

  const html = getEmailTemplate(contentHtml, generalSettings);

  await req.payload.sendEmail({
    to: booking.customer.email,
    subject: subject,
    html: html,
  });
}

async function getInstructions(req: any, type: 'pre-treatment' | 'post-treatment', booking: any) {
  const serviceIds = Array.isArray(booking.service)
    ? booking.service.map((s: any) => typeof s === 'string' ? s : s.id)
    : [typeof booking.service === 'string' ? booking.service : booking.service.id];

  const categoryIds = Array.isArray(booking.service)
    ? booking.service.map((s: any) => typeof s === 'object' && s.category ? (typeof s.category === 'string' ? s.category : s.category.id) : null).filter(Boolean)
    : [typeof booking.service === 'object' && booking.service.category ? (typeof booking.service.category === 'string' ? booking.service.category : booking.service.category.id) : null].filter(Boolean);

  const { docs: instructions } = await req.payload.find({
    collection: 'instructions',
    where: {
      and: [
        { type: { equals: type } },
        { active: { equals: true } },
        {
          or: [
            { relatedServices: { in: serviceIds } },
            { category: { in: categoryIds } }
          ]
        }
      ],
    },
  });

  if (instructions.length === 0) return '';

  return `
    <div style="margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px;">
      <h3 style="color: #2B2C28; font-family: 'Playfair Display', serif;">${type === 'pre-treatment' ? 'Pre-Treatment Instructions' : 'Aftercare Instructions'}</h3>
      <ul style="padding-left: 20px; color: #555;">
        ${instructions.map((inst: any) => `<li><strong>${inst.title}</strong>: ${extractTextFromLexical(inst.content)}</li>`).join('')}
      </ul>
    </div>
  `;
}

function getEmailTemplate(content: string, generalSettings?: any): string {
  const address = generalSettings?.address || '';
  const phone = generalSettings?.phoneNumber || '';
  const siteName = generalSettings?.siteName || 'IVY Beauty & Spa';

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; line-height: 1.6; color: #2B2C28; background-color: #F4F4F4; margin: 0; padding: 0; }
    .container { max-width: 600px; margin: 20px auto; background-color: #FFFFFF; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.05); }
    .header { background-color: #0ABAB5; color: #FFFFFF; padding: 20px; text-align: center; }
    .header h1 { margin: 0; font-family: 'Playfair Display', Georgia, serif; font-size: 24px; font-weight: normal; letter-spacing: 1px; }
    .content { padding: 30px; }
    .footer { background-color: #F9F9F9; padding: 20px; text-align: center; font-size: 12px; color: #888; border-top: 1px solid #EEE; }
    a { color: #0ABAB5; text-decoration: none; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>${siteName}</h1>
    </div>
    <div class="content">
      ${content}
    </div>
    <div class="footer">
      <p>&copy; ${new Date().getFullYear()} ${siteName}. All rights reserved.</p>
      ${address ? `<p>${address}</p>` : ''}
      ${phone ? `<p>Hotline: ${phone}</p>` : ''}
    </div>
  </div>
</body>
</html>
  `;
}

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

function convertLexicalToHtml(content: any): string {
  if (!content || !content.root || !content.root.children) return '';

  const serializeNode = (node: any): string => {
    if (node.type === 'text') {
      let text = node.text;
      if (node.format & 1) text = `<strong>${text}</strong>`;
      if (node.format & 2) text = `<em>${text}</em>`;
      if (node.format & 8) text = `<u>${text}</u>`;
      return text;
    }
    if (node.type === 'link') {
      return `<a href="${node.fields.url}" target="${node.fields.newTab ? '_blank' : '_self'}">${node.children.map(serializeNode).join('')}</a>`;
    }
    if (node.type === 'paragraph') {
      return `<p>${node.children.map(serializeNode).join('')}</p>`;
    }
    if (node.children) {
      return node.children.map(serializeNode).join('');
    }
    return '';
  };

  return content.root.children.map(serializeNode).join('');
}

function processTemplate(template: string, data: Record<string, string>): string {
  let result = template;
  for (const [key, value] of Object.entries(data)) {
    result = result.replace(new RegExp(`{{${key}}}`, 'g'), value);
  }
  return result;
}

function extractTextFromLexical(content: any): string {
  if (!content || !content.root || !content.root.children) return '';
  return content.root.children.map((child: any) => {
    if (child.children) return child.children.map((c: any) => c.text).join('');
    return '';
  }).join('\n');
}