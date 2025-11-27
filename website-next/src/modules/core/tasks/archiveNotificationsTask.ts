import { TaskConfig } from 'payload';

export const archiveNotificationsTask: TaskConfig = {
  slug: 'archive-notifications',
  handler: async (args) => {
    const { payload } = args as any;
    const retentionDays = 60;
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - retentionDays);

    try {
      const result = await payload.delete({
        collection: 'notifications',
        where: {
          sentAt: {
            less_than: cutoffDate.toISOString(),
          },
        },
      });

      return {
        output: {
          message: `Successfully archived/deleted ${result.docs.length} old notifications.`,
          deletedCount: result.docs.length,
        },
      };
    } catch (error: any) {
      throw new Error(`Failed to archive notifications: ${error.message}`);
    }
  },
};
