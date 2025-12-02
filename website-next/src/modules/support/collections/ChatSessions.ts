import { CollectionConfig } from 'payload';
import { isStaff, isAdmin } from '@/lib/access';
import { AIService } from '../services/AIService';

const ChatSessions: CollectionConfig = {
  slug: 'chat-sessions',
  admin: {
    group: 'Support Center',
    useAsTitle: 'externalId',
  },
  access: {
    read: isStaff,
    create: isStaff,
    update: isStaff,
    delete: isAdmin,
  },
  hooks: {
    afterChange: [
      async ({ doc, previousDoc, req }) => {
        // Only trigger if status changed to 'closed'
        if (doc.status === 'closed' && previousDoc?.status !== 'closed') {
          try {
            // Fetch messages
            const messages = await req.payload.find({
              collection: 'chat-messages',
              where: {
                session: { equals: doc.id }
              },
              sort: 'createdAt',
              limit: 100
            });

            const formattedMessages = messages.docs.map((m: any) => ({
              sender: m.senderType,
              content: m.content
            }));

            const summary = await AIService.summarizeChat(formattedMessages);
            const analysis = await AIService.analyzeTicket(summary);

            // Update session with summary and sentiment
            // Note: We use update directly, but be careful of infinite loops if we hook on update
            // Since we are updating 'summary' and not 'status', it shouldn't re-trigger this specific check
            await req.payload.update({
              collection: 'chat-sessions',
              id: doc.id,
              data: {
                summary: summary,
                sentiment: analysis.sentiment
              } as any
            });

          } catch (e) {
            console.error("Failed to summarize chat", e);
          }
        }
      }
    ]
  },
  fields: [
    { name: 'source', type: 'select', options: ['web_widget', 'zalo', 'facebook', 'whatsapp', 'sms', 'internal'], required: true },
    { name: 'externalId', type: 'text' }, // Zalo User ID or FB PSID
    { name: 'customer', type: 'relationship', relationTo: 'customers', required: false },
    { name: 'participants', type: 'relationship', relationTo: 'staff', hasMany: true },
    { name: 'status', type: 'select', options: ['active_ai', 'waiting_agent', 'active_agent', 'closed'], defaultValue: 'active_ai' },
    { name: 'department', type: 'select', options: ['general', 'medical', 'booking'] },
    { name: 'assignedAgent', type: 'relationship', relationTo: 'staff' },
    { name: 'priority', type: 'select', options: ['low', 'medium', 'high'] },
    { name: 'tags', type: 'array', fields: [{ name: 'tag', type: 'text' }] },
    { name: 'rating', type: 'number', min: 1, max: 5 },
    { name: 'summary', type: 'textarea', admin: { readOnly: true } },
    { name: 'sentiment', type: 'select', options: ['Positive', 'Neutral', 'Negative'], admin: { readOnly: true } },
    { name: 'metadata', type: 'json' }
  ]
};

export default ChatSessions;
