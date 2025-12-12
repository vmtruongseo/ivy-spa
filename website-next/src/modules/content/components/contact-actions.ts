'use server'

import { getPayloadClient } from '@/lib/payload';

export async function submitContactForm(data: {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}) {
  const payload = await getPayloadClient();

  try {
    await payload.create({
      collection: 'contact-submissions',
      data: {
        name: data.name,
        email: data.email,
        phone: data.phone,
        message: `Subject: ${data.subject}\n\n${data.message}`,
        source: 'contact_form',
        status: 'new',
      },
    });
    return { success: true };
  } catch (error) {
    console.error('Error submitting contact form:', error);
    return { success: false, error: 'Failed to submit form' };
  }
}
