import { Payload } from 'payload';
import { sendPushNotification } from '../tasks/sendPushNotification';
import { User } from '@/payload-types';

export type NotificationType = 'system' | 'marketing' | 'transactional';

export interface NotificationTarget {
  userIds?: string[];
  roles?: ('admin' | 'manager' | 'receptionist' | 'staff' | 'customer')[];
  broadcast?: boolean;
  [key: string]: unknown;
}

export class NotificationService {
  private payload: Payload;

  constructor(payload: Payload) {
    this.payload = payload;
  }

  async send(
    title: string,
    body: string,
    type: NotificationType,
    target: NotificationTarget,
    data?: any
  ) {
    // 1. Resolve Users
    let users: User[] = [];

    if (target.broadcast) {
      const result = await this.payload.find({
        collection: 'users',
        limit: 1000, // Batching needed for production
      });
      users = result.docs as User[];
    } else if (target.userIds && target.userIds.length > 0) {
      const result = await this.payload.find({
        collection: 'users',
        where: {
          id: { in: target.userIds },
        },
      });
      users = result.docs as User[];
    } else if (target.roles && target.roles.length > 0) {
      const result = await this.payload.find({
        collection: 'users',
        where: {
          roles: { in: target.roles },
        },
      });
      users = result.docs as User[];
    }

    // 2. Create Notification Record
    // The 'afterChange' hook on the 'notifications' collection will handle the actual dispatching
    // via the dispatch() method below. This prevents double-sending.
    
    let targetType: 'broadcast' | 'user' | 'role' = 'broadcast';
    let targetRoles = undefined;
    let targetUsers = undefined;

    if (target.userIds) {
        targetType = 'user';
        targetUsers = target.userIds;
    } else if (target.roles) {
        targetType = 'role';
        targetRoles = target.roles;
    }

    const doc = await this.payload.create({
      collection: 'notifications',
      data: {
        title,
        body,
        type,
        targetType,
        targetRoles,
        targetUsers,
        status: 'sent',
        sentAt: new Date().toISOString(),
      },
    });

    return { success: true, notificationId: doc.id };
  }

  async dispatch(notification: any) {
      const { title, body, type, targetType, targetRoles, targetUsers, data, id } = notification;
      
      // 1. Resolve Users
      let users: User[] = [];
  
      if (targetType === 'broadcast') {
        const result = await this.payload.find({
          collection: 'users',
          limit: 1000, // Batching needed for production
        });
        users = result.docs as User[];
      } else if (targetType === 'user' && targetUsers && targetUsers.length > 0) {
        // targetUsers can be array of IDs or array of User objects
        const userIds = targetUsers.map((u: any) => typeof u === 'string' ? u : u.id);
        const result = await this.payload.find({
          collection: 'users',
          where: {
            id: { in: userIds },
          },
        });
        users = result.docs as User[];
      } else if (targetType === 'role' && targetRoles && targetRoles.length > 0) {
        const result = await this.payload.find({
          collection: 'users',
          where: {
            roles: { in: targetRoles },
          },
        });
        users = result.docs as User[];
      }
  
      // 2. Send Notifications
      let successCount = 0;
      let failureCount = 0;

      const results = await Promise.all(
        users.map(async (user) => {
          // Send Push
          const pushResult = await this.sendPushToUser(user.id, title, body, data, id);
          
          // Check if at least one subscription succeeded
          const isSuccess = Array.isArray(pushResult) && pushResult.some((r: any) => r.success);
          if (isSuccess) successCount++;
          else failureCount++;

          return { userId: user.id, push: pushResult };
        })
      );
      
      // Update Delivery Stats
      try {
          await this.payload.update({
              collection: 'notifications',
              id,
              data: {
                  deliveryStats: {
                      total: users.length,
                      success: successCount,
                      failed: failureCount
                  }
              }
          });
      } catch (e) {
          console.error('Failed to update delivery stats', e);
      }
      
      return results;
  }

  private async sendPushToUser(userId: string, title: string, body: string, data?: any, notificationId?: string) {
    try {
        const subscriptions = await this.payload.find({
            collection: 'push-subscriptions',
            where: {
                user: { equals: userId },
                active: { equals: true }
            }
        });

        if (subscriptions.docs.length === 0) {
            return { success: false, error: 'No active subscriptions' };
        }

        const results = await Promise.all(subscriptions.docs.map(async (sub: any) => {
            // Rate Limiting Check (1 minute per user/device)
            if (sub.lastSentAt) {
                const lastSent = new Date(sub.lastSentAt).getTime();
                const now = Date.now();
                if (now - lastSent < 60000) { // 1 minute limit
                    console.warn(`Rate limit exceeded for subscription ${sub.id}`);
                    return { success: false, error: 'Rate limit exceeded' };
                }
            }

            const url = data?.url || '/';
            const trackingUrl = notificationId 
                ? `${url}${url.includes('?') ? '&' : '?'}notification_id=${notificationId}`
                : url;

            const payload = {
                title,
                body,
                icon: '/icon-192x192.png',
                badge: '/badge-72x72.png',
                url: trackingUrl,
                ...data
            };

            const result = await sendPushNotification({
                endpoint: sub.endpoint,
                keys: sub.keys
            }, payload);

            if (result?.success) {
                // Update lastSentAt
                try {
                    await this.payload.update({
                        collection: 'push-subscriptions',
                        id: sub.id,
                        data: {
                            lastSentAt: new Date().toISOString()
                        }
                    });
                } catch (updateError) {
                    console.error('Failed to update lastSentAt:', updateError);
                }
            }

            return result;
        }));

        return results;
    } catch (error) {
        console.error(`Failed to send push to user ${userId}:`, error);
        return { success: false, error };
    }
  }
}
