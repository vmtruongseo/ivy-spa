import { registerAction } from '../registry/ActionRegistry';
import { ZaloAdapter } from '../../support/adapters/ZaloAdapter';

export function registerNotificationActions() {
    registerAction('notification.create', async ({ payload, input }) => {
        const { userId, title, message, type = 'info' } = input;

        if (!userId || !title || !message) {
            throw new Error('Missing required fields: userId, title, message');
        }

        console.log(`[Automation] Creating notification for user ${userId}: ${title}`);

        try {
            await payload.create({
                collection: 'notifications',
                data: {
                    recipient: userId,
                    title,
                    message,
                    type,
                    read: false,
                    createdAt: new Date().toISOString(),
                } as any,
            });
            return { success: true };
        } catch (error) {
             console.warn('[Automation] Failed to create notification record:', error);
             return { success: false, error: String(error) };
        }
    });

    registerAction('zalo.send_message', async ({ input }) => {
        const { zaloUserId, message } = input;
        
        if (!zaloUserId || !message) {
             throw new Error('Missing required fields: zaloUserId, message');
        }

        console.log(`[Automation] Sending Zalo message to ${zaloUserId}: ${message}`);

        try {
            const adapter = new ZaloAdapter();
            await adapter.sendDirectMessage(zaloUserId, message);
            return { success: true };
        } catch (error) {
            console.error('[Automation] Zalo Error:', error);
            throw error;
        }
    });
}
