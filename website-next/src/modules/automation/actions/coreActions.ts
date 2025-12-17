import { registerAction } from '../registry/ActionRegistry';

export function registerCoreActions() {
    registerAction('core.log', async ({ input }) => {
        console.log('Workflow Log:', input.message);
        return { logged: true, message: input.message };
    });

    registerAction('core.send_email', async ({ payload, input }) => {
        if (!input.to || !input.subject || !input.html) {
            throw new Error('Missing required email fields: to, subject, html');
        }
        
        await payload.sendEmail({
            to: input.to,
            subject: input.subject,
            html: input.html,
            from: input.from, // Optional
        });
        return { sent: true };
    });

    registerAction('core.noop', async () => {
        // Do nothing
        return {};
    });
}
