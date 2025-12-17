
import { getPayloadClient } from '../../lib/payload';

const createLexicalParagraph = (text: string) => ({
  children: [
    {
      detail: 0,
      format: 0,
      mode: 'normal',
      style: '',
      text: text,
      type: 'text',
      version: 1,
    },
  ],
  direction: 'ltr',
  format: '',
  indent: 0,
  type: 'paragraph',
  version: 1,
});

const createLexicalRoot = (paragraphs: any[]) => ({
  root: {
    children: paragraphs,
    direction: 'ltr',
    format: '',
    indent: 0,
    type: 'root',
    version: 1,
  },
});

async function createIfMissing(payload: any, data: any) {
  const existing = await payload.find({
    collection: 'notification-templates',
    where: {
      triggerEvent: { equals: data.triggerEvent },
      // For category-specific templates, we might want to check relatedCategories too, 
      // but for global ones, triggerEvent is unique enough for this seed script.
      ...(data.applyTo === 'category' && data.relatedCategories ? {
          'relatedCategories': { in: data.relatedCategories }
      } : {})
    },
    limit: 1,
  });

  if (existing.totalDocs > 0) {
    console.log(`Template for ${data.triggerEvent} already exists. Updating...`);
    await payload.update({
      collection: 'notification-templates',
      id: existing.docs[0].id,
      data,
    });
    return;
  }

  await payload.create({
    collection: 'notification-templates',
    data,
  });
  console.log(`Created template: ${data.name}`);
}

async function seedNotificationTemplates() {
  const payload = await getPayloadClient();

  console.log('Seeding Notification Templates...');

  // 1. Booking Confirmation
  const confirmationContent = [
    createLexicalParagraph('Dear {{customerName}},'),
    createLexicalParagraph('Your appointment has been successfully scheduled:'),
    createLexicalParagraph('• Time: {{startTime}}'),
    createLexicalParagraph('• Service: {{serviceName}}'),
    createLexicalParagraph('• Location: {{locationName}}'),
    createLexicalParagraph('• Address: {{locationAddress}}'),
    createLexicalParagraph('If you need to reschedule, please notify us at least 48 hours in advance so we can accommodate our team accordingly.'),
    createLexicalParagraph('We look forward to welcoming you at IVY Beauty & Spa 💕'),
  ];

  await createIfMissing(payload, {
    name: 'Booking Confirmation',
    triggerEvent: 'booking-confirmation',
    applyTo: 'global',
    channels: ['email', 'sms'],
    emailSubject: 'Appointment Confirmation - IVY Beauty & Spa',
    emailContent: createLexicalRoot(confirmationContent),
    smsContent: 'Your appointment at {{locationName}} is confirmed for {{startTime}}. Service: {{serviceName}}. Reschedule >48h in advance. See you soon! 💕',
    active: true,
  });

  // 2. Reminder 24h
  const reminder24hContent = [
    createLexicalParagraph('Hi {{customerName}},'),
    createLexicalParagraph('This is a friendly reminder of your upcoming appointment:'),
    createLexicalParagraph('• Time: {{startTime}}'),
    createLexicalParagraph('• Service: {{serviceName}}'),
    createLexicalParagraph('• Location: {{locationName}}'),
    createLexicalParagraph('• Address: {{locationAddress}}'),
    createLexicalParagraph('Should you need to reschedule, kindly let us know as soon as possible.'),
    createLexicalParagraph('We’re looking forward to pampering you! 🌸'),
  ];

  await createIfMissing(payload, {
    name: 'Reminder (24h)',
    triggerEvent: 'booking-reminder-24h',
    applyTo: 'global',
    channels: ['email', 'sms'],
    emailSubject: 'Appointment Reminder - IVY Beauty & Spa',
    emailContent: createLexicalRoot(reminder24hContent),
    smsContent: 'Reminder: Appointment at {{locationName}} tomorrow {{startTime}}. Service: {{serviceName}}. See you soon! 🌸',
    active: true,
  });

  // 3. Reminder 3h
  const reminder3hContent = [
    createLexicalParagraph('Dear {{customerName}},'),
    createLexicalParagraph('Your appointment is just a few hours away:'),
    createLexicalParagraph('• Time: {{startTime}}'),
    createLexicalParagraph('• Service: {{serviceName}}'),
    createLexicalParagraph('• Location: {{locationName}}'),
    createLexicalParagraph('Our team is ready to welcome you with care and attention. See you soon at IVY Beauty & Spa! 💖'),
  ];

  await createIfMissing(payload, {
    name: 'Reminder (3h)',
    triggerEvent: 'booking-reminder-3h',
    applyTo: 'global',
    channels: ['email', 'sms'],
    emailSubject: 'Appointment Reminder - IVY Beauty & Spa',
    emailContent: createLexicalRoot(reminder3hContent),
    smsContent: 'Your appointment is in 3 hours! {{startTime}} at {{locationName}}. We are ready to welcome you! 💖',
    active: true,
  });

  // 4. Booking Cancelled
  const cancelledContent = [
    createLexicalParagraph('Dear {{customerName}},'),
    createLexicalParagraph('Your appointment has been successfully cancelled as requested:'),
    createLexicalParagraph('• Time: {{startTime}}'),
    createLexicalParagraph('• Service: {{serviceName}}'),
    createLexicalParagraph('• Location: {{locationName}}'),
    createLexicalParagraph('We hope to see you again soon. You can book a new appointment anytime via our website.'),
    createLexicalParagraph('Best regards, IVY Beauty & Spa'),
  ];

  await createIfMissing(payload, {
    name: 'Booking Cancelled',
    triggerEvent: 'booking-cancelled',
    applyTo: 'global',
    channels: ['email', 'sms'],
    emailSubject: 'Appointment Cancellation - IVY Beauty & Spa',
    emailContent: createLexicalRoot(cancelledContent),
    smsContent: 'Your appointment at {{locationName}} on {{startTime}} has been cancelled. We hope to see you again soon!',
    active: true,
  });

  // Fetch Categories for Aftercare
  const categories = await payload.find({
    collection: 'categories',
    limit: 100,
  });

  console.log('Available Categories:', JSON.stringify(categories.docs.map((c: any) => ({ id: c.id, name: c.name })), null, 2));

  const facialCategory = categories.docs.find((c: any) => {
    const name = c.name;
    if (typeof name === 'string') {
      return name.toLowerCase().includes('facial');
    }
    return name?.en?.toLowerCase().includes('facial') || name?.vi?.toLowerCase().includes('facial');
  });

  const massageCategory = categories.docs.find((c: any) => {
    const name = c.name;
    if (typeof name === 'string') {
      return name.toLowerCase().includes('massage');
    }
    return name?.en?.toLowerCase().includes('massage') || name?.vi?.toLowerCase().includes('massage');
  });

  // 4. Aftercare Facial
  if (facialCategory) {
    const facialContent = [
      createLexicalParagraph('Thank you, {{customerName}}, for visiting us today for your Facial Treatment 💆‍♀️'),
      createLexicalParagraph('💡 Post-care tips:'),
      createLexicalParagraph('• Avoid sun exposure and wear SPF 30+ daily'),
      createLexicalParagraph('• Refrain from makeup and harsh cleansers for 24–48 hours'),
      createLexicalParagraph('If you experience any unusual skin reactions, please contact us immediately at {{phone}}.'),
    ];

    await createIfMissing(payload, {
      name: 'Aftercare - Facial',
      triggerEvent: 'booking-completed',
      applyTo: 'category',
      relatedCategories: [facialCategory.id],
      channels: ['email'],
      emailSubject: 'Thank You & Aftercare - IVY Beauty & Spa',
      emailContent: createLexicalRoot(facialContent),
      active: true,
    });
  } else {
    console.warn('Facial category not found, skipping Facial Aftercare template.');
  }

  // 5. Aftercare Massage
  if (massageCategory) {
    const massageContent = [
      createLexicalParagraph('Thank you, {{customerName}}, for choosing our Body Massage service today 🌼'),
      createLexicalParagraph('💡 Post-care tips:'),
      createLexicalParagraph('• Drink plenty of water to help with detoxification'),
      createLexicalParagraph('• Avoid hot showers and vigorous exercise for the next 4–6 hours'),
      createLexicalParagraph('• Rest and relax to let your body fully benefit from the treatment'),
    ];

    await createIfMissing(payload, {
      name: 'Aftercare - Body Massage',
      triggerEvent: 'booking-completed',
      applyTo: 'category',
      relatedCategories: [massageCategory.id],
      channels: ['email'],
      emailSubject: 'Thank You & Aftercare - IVY Beauty & Spa',
      emailContent: createLexicalRoot(massageContent),
      active: true,
    });
  } else {
    console.warn('Massage category not found, skipping Massage Aftercare template.');
  }

  console.log('Seeding completed!');
  process.exit(0);
}

seedNotificationTemplates();
