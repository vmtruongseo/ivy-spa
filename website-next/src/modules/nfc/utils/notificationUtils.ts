import { Payload } from 'payload';

/**
 * Send a notification to a specific user
 */
export async function notifyUser(
  payload: Payload,
  userId: string,
  title: string,
  body: string,
  type: 'system' | 'marketing' | 'transactional' = 'system'
) {
  try {
    await payload.create({
      collection: 'notifications',
      data: {
        title,
        body,
        type,
        targetType: 'user',
        targetUsers: [userId],
        status: 'sent',
        sentAt: new Date().toISOString(),
        scheduling: {
          type: 'immediate',
        },
      },
    });
  } catch (error) {
    payload.logger.error({ err: error }, `Failed to send notification to user ${userId}`);
  }
}

/**
 * Send a notification to all admins and managers
 */
export async function notifyAdmins(
  payload: Payload,
  title: string,
  body: string,
  type: 'system' | 'marketing' | 'transactional' = 'system'
) {
  try {
    await payload.create({
      collection: 'notifications',
      data: {
        title,
        body,
        type,
        targetType: 'role',
        targetRoles: ['admin', 'manager'],
        status: 'sent',
        sentAt: new Date().toISOString(),
        scheduling: {
          type: 'immediate',
        },
      },
    });
  } catch (error) {
    payload.logger.error({ err: error }, 'Failed to send notification to admins');
  }
}
