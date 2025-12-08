import { getPayloadClient } from '@/lib/payload';
import { sendPushNotification } from '@/modules/core/tasks/sendPushNotification';

export async function executeCampaign(campaignId: string) {
  const payload = await getPayloadClient();
  
  // 1. Fetch Campaign
  const campaignDoc = await payload.findByID({ 
    collection: 'campaigns', 
    id: campaignId 
  });

  const campaign = campaignDoc as any;

  if (!campaign) {
    throw new Error(`Campaign ${campaignId} not found`);
  }

  if ((campaign.status as string) === 'sent' || (campaign.status as string) === 'cancelled') {
    console.log(`Campaign ${campaignId} is already ${campaign.status}. Skipping.`);
    return;
  }

  console.log(`Starting execution for campaign: ${campaign.name} (${campaign.type})`);

  // 2. Update Status to Processing
  await payload.update({
    collection: 'campaigns',
    id: campaignId,
    data: { status: 'processing' as any }
  });

  try {
    // 3. Resolve Target Audience
    let targetCustomers: any[] = [];

    const audience = campaign.targetAudience as string;

    if (audience === 'manual') {
      // manualList is an array of IDs or objects depending on depth
      // We ensure we have objects
      if (campaign.manualList && campaign.manualList.length > 0) {
         // If they are IDs, we might need to fetch them, but usually depth handles it.
         // For safety, let's query them if we're not sure of depth, 
         // but assuming standard depth=1 or we use the IDs to query users.
         // Actually, manualList stores Customer IDs.
         const ids = campaign.manualList.map((c: any) => typeof c === 'string' ? c : c.id);
         const result = await payload.find({
            collection: 'customers',
            where: {
                id: { in: ids },
                user: { exists: true } // Only those with users can receive push
            },
            limit: 5000,
         });
         targetCustomers = result.docs;
      }
    } else if (audience === 'all') {
      const result = await payload.find({
        collection: 'customers',
        where: { user: { exists: true } },
        limit: 5000, // TODO: Implement batching for large datasets
      });
      targetCustomers = result.docs;
    } else if (audience === 'vip') {
       // Assuming VIP is > 1000 points for now
       const result = await payload.find({
        collection: 'customers',
        where: {
            user: { exists: true },
            loyaltyPoints: { greater_than: 1000 }
        },
        limit: 5000,
      });
      targetCustomers = result.docs;
    } else if (audience === 'inactive') {
        // Placeholder: Inactive logic requires lastVisit field or complex query
        // For now, return empty or implement if lastVisit exists
        console.warn('Inactive audience targeting not fully implemented yet.');
    }

    console.log(`Found ${targetCustomers.length} target customers.`);

    // 4. Execute Send (Push Notification)
    if (campaign.type === 'push') {
        let sentCount = 0;
        let failedCount = 0;

        for (const customer of targetCustomers) {
            if (!customer.user) continue;

            const userId = typeof customer.user === 'string' ? customer.user : customer.user.id;

            // Find subscriptions for this user
            const subs = await payload.find({
                collection: 'push-subscriptions',
                where: { user: { equals: userId } }
            });

            if (subs.docs.length === 0) {
                // Log skipped/no-sub
                continue;
            }

            // Send to all devices of the user
            for (const sub of subs.docs) {
                const notificationPayload = {
                    title: campaign.name, // Or add a specific title field to campaign
                    body: campaign.content,
                    url: campaign.link || '/', // Add link field to campaign if missing
                    icon: '/icon-192x192.png'
                };

                const result = await sendPushNotification(
                    { endpoint: sub.endpoint, keys: sub.keys },
                    notificationPayload
                );

                // 5. Log Result
                await payload.create({
                    collection: 'campaign-logs' as any,
                    data: {
                        campaign: campaignId,
                        customer: customer.id,
                        channel: 'push',
                        status: result.success ? 'sent' : 'failed',
                        sentAt: new Date().toISOString(),
                        error: result.error ? String(result.error) : undefined,
                        messageId: sub.id // Using sub ID as proxy for message ID
                    } as any
                });

                if (result.success) sentCount++;
                else failedCount++;
            }
        }

        // 6. Update Campaign Stats
        await payload.update({
            collection: 'campaigns',
            id: campaignId,
            data: {
                status: 'sent' as any,
                stats: {
                    sentCount: sentCount,
                    failedCount: failedCount,
                    openCount: 0,
                    clickCount: 0,
                    deliveredCount: sentCount // Assuming sent = delivered for push
                }
            }
        });

        console.log(`Campaign execution finished. Sent: ${sentCount}, Failed: ${failedCount}`);
    } else {
        console.log(`Channel ${campaign.type} not yet implemented in executeCampaign.`);
    }

  } catch (error) {
    console.error('Campaign execution error:', error);
    await payload.update({
        collection: 'campaigns',
        id: campaignId,
        data: { status: 'failed' as any }
    });
  }
}
