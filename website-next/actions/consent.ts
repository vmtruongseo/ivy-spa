'use server'

import { getPayloadClient } from "@/lib/payload";
import { headers } from "next/headers";
import { auth } from "@/auth";

export async function logConsent(preferences: { essential: boolean; analytics: boolean; marketing: boolean }, consentId: string) {
  const payload = await getPayloadClient();
  const headersList = await headers();
  const ip = headersList.get('x-forwarded-for') || headersList.get('x-real-ip') || 'unknown';
  const userAgent = headersList.get('user-agent') || 'unknown';
  const session = await auth();

  try {
    await payload.create({
      collection: 'consent-logs',
      data: {
        ip: ip as string,
        userAgent,
        user: session?.user?.id,
        preferences,
        consentId,
      },
    });
    return { success: true };
  } catch (error) {
    console.error('Failed to log consent:', error);
    return { success: false, error: 'Failed to log consent' };
  }
}
