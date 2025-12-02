import { CollectionConfig } from 'payload';
import { isStaff, isAdmin } from '@/lib/access';

const ChatMessages: CollectionConfig = {
  slug: 'chat-messages',
  admin: {
    group: 'Support Center',
  },
  access: {
    read: isStaff,
    create: isStaff,
    update: isStaff,
    delete: isAdmin,
  },
  hooks: {
    afterChange: [
      async ({ doc, operation, req }) => {
        // Handle Customer Messages (Ticket System)
        if (operation === 'create' && doc.senderType === 'user' && doc.session) {
          try {
            const session = await req.payload.findByID({
              collection: 'chat-sessions',
              id: typeof doc.session === 'string' ? doc.session : doc.session.id
            });

            if (session) {
               let targetType: 'role' | 'user' | 'broadcast' = 'role';
               let targetRoles: ('admin' | 'manager' | 'receptionist')[] | undefined = ['admin', 'manager', 'receptionist'];
               let targetUsers: string[] | undefined = undefined;

               if (session.assignedAgent) {
                  targetType = 'user';
                  const agentId = typeof session.assignedAgent === 'string' ? session.assignedAgent : session.assignedAgent.id;
                  targetUsers = [agentId];
                  targetRoles = undefined;
               }

               await req.payload.create({
                  collection: 'notifications',
                  data: {
                    title: `New Message from ${session.externalId || 'Guest'}`,
                    body: doc.content.substring(0, 50),
                    type: 'system',
                    targetType: targetType,
                    targetRoles: targetRoles,
                    targetUsers: targetUsers,
                    scheduling: { type: 'immediate' },
                    status: 'sent'
                  }
               });
            }
          } catch (e) {
             console.error("Failed to create notification for chat", e);
          }
        }

        // Handle Internal Staff Messages
        if (operation === 'create' && doc.internalChat) {
          try {
            const chat = await req.payload.findByID({
              collection: 'internal-chats',
              id: typeof doc.internalChat === 'string' ? doc.internalChat : doc.internalChat.id
            });

            if (chat && chat.participants) {
               // Get current user (sender)
               const senderId = req.user?.id;
               
               // Filter out sender
               const recipients = (chat.participants as any[]).map(p => typeof p === 'string' ? p : p.id).filter(id => id !== senderId);

               if (recipients.length > 0) {
                   await req.payload.create({
                      collection: 'notifications',
                      data: {
                        title: `New Internal Message from ${doc.senderName}`,
                        body: doc.content.substring(0, 50),
                        type: 'system',
                        targetType: 'user',
                        targetUsers: recipients,
                        scheduling: { type: 'immediate' },
                        status: 'sent'
                      }
                   });
               }
               
               // Update lastMessage in InternalChat
               await req.payload.update({
                 collection: 'internal-chats',
                 id: chat.id,
                 data: {
                   lastMessage: doc.content.substring(0, 50),
                   lastMessageAt: new Date().toISOString()
                 }
               });
            }
          } catch (e) {
             console.error("Failed to handle internal chat message", e);
          }
        }
      }
    ]
  },
  fields: [
    { 
      name: 'session', 
      type: 'relationship', 
      relationTo: 'chat-sessions', 
      required: false,
      validate: (value: any, { data }: any) => {
        if (!value && !data?.internalChat) {
          return 'Either session or internalChat is required';
        }
        return true;
      }
    },
    {
      name: 'internalChat',
      type: 'relationship',
      relationTo: 'internal-chats',
      required: false,
    },
    { name: 'senderType', type: 'select', options: ['user', 'bot', 'agent', 'system'], required: true },
    { name: 'senderName', type: 'text' }, // "AI Assistant", "Dr. Thao", "Guest"
    { name: 'content', type: 'textarea', required: true },
    { name: 'attachments', type: 'upload', relationTo: 'media', hasMany: true },
    { name: 'isInternal', type: 'checkbox', defaultValue: false }, // For Whisper Mode
    { name: 'readAt', type: 'date' }
  ]
};

export default ChatMessages;
