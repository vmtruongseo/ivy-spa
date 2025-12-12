'use server'

import { getPayloadClient } from "@/lib/payload";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";

export async function getCookieConsentLogs(limit = 50, page = 1) {
  const session = await auth();
  if (!session?.user) return { error: "Unauthorized" };
  const payload = await getPayloadClient();

  try {
    const logs = await payload.find({
      collection: 'cookie-consent-logs',
      limit,
      page,
      sort: '-createdAt',
    });
    return { success: true, data: logs };
  } catch (error) {
    console.error("Error fetching cookie logs:", error);
    return { error: "Failed to fetch logs" };
  }
}

export async function getCookieConsentStats() {
  const session = await auth();
  if (!session?.user) return { error: "Unauthorized" };
  const payload = await getPayloadClient();

  try {
    const total = await payload.count({ collection: 'cookie-consent-logs' });
    const acceptedAll = await payload.count({ collection: 'cookie-consent-logs', where: { consentType: { equals: 'all' } } });
    const rejectedAll = await payload.count({ collection: 'cookie-consent-logs', where: { consentType: { equals: 'rejected' } } });
    const custom = await payload.count({ collection: 'cookie-consent-logs', where: { consentType: { equals: 'custom' } } });

    return {
        success: true,
        data: {
            total: total.totalDocs,
            acceptedAll: acceptedAll.totalDocs,
            rejectedAll: rejectedAll.totalDocs,
            custom: custom.totalDocs
        }
    }
  } catch (error) {
    console.error("Error fetching cookie stats:", error);
    return { error: "Failed to fetch stats" };
  }
}

export async function logCookieConsent(data: {
  consentType: 'all' | 'necessary' | 'custom' | 'rejected';
  preferences?: any;
  triggerAction: string;
  sessionId?: string;
}) {
  const payload = await getPayloadClient();
  try {
    const { headers } = await import("next/headers");
    const headersList = await headers();
    const ipAddress = headersList.get("x-forwarded-for") || "unknown";
    const userAgent = headersList.get("user-agent") || "unknown";

    await payload.create({
      collection: 'cookie-consent-logs',
      data: {
        ipAddress,
        userAgent,
        consentType: data.consentType,
        preferences: data.preferences,
        triggerAction: data.triggerAction,
        sessionId: data.sessionId,
      },
    });
    return { success: true };
  } catch (error) {
    console.error("Error logging cookie consent:", error);
    return { error: "Failed to log consent" };
  }
}
