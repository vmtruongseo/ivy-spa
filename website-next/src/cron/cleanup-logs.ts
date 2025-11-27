import { Payload } from 'payload';

export const cleanupLogs = async (payload: Payload) => {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  try {
    // Cleanup old notifications
    const result = await payload.delete({
      collection: 'notifications',
      where: {
        and: [
          {
            createdAt: {
              less_than: thirtyDaysAgo.toISOString(),
            },
          },
          {
            status: {
              equals: 'sent',
            },
          },
        ],
      },
    });

    payload.logger.info(`Cleaned up ${result.docs.length} old notifications.`);
  } catch (error) {
    payload.logger.error({ err: error }, 'Failed to cleanup old notifications');
  }
};
