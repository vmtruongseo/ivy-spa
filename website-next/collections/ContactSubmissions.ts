import { CollectionConfig } from 'payload';
import { AIService } from '@/modules/support/services/AIService';

export const ContactSubmissions: CollectionConfig = {
  slug: 'contact-submissions',
  admin: {
    useAsTitle: 'email',
    group: 'CRM',
  },
  hooks: {
    beforeChange: [
      async ({ data, operation }) => {
        if (operation === 'create' && data.message) {
          try {
            const analysis = await AIService.analyzeTicket(data.message);
            data.aiAnalysis = {
              sentiment: analysis.sentiment,
              suggestedCategory: analysis.suggestedCategory
            };
          } catch (e) {
            console.error("AI Analysis failed", e);
          }
        }
        return data;
      }
    ],
    afterChange: [
      async ({ doc, operation, req }) => {
        if (operation === 'create') {
          try {
            await req.payload.create({
              collection: 'notifications',
              data: {
                title: `New Ticket: ${doc.name}`,
                body: `New ticket from ${doc.name} (${doc.email}): ${doc.message?.substring(0, 50)}...`,
                type: 'system',
                targetType: 'role',
                targetRoles: ['admin', 'manager', 'receptionist'],
                scheduling: { type: 'immediate' },
                status: 'sent'
              }
            });
          } catch (e) {
            console.error("Failed to create notification for ticket", e);
          }
        }
      }
    ]
  },
  access: {
    create: () => true, // Allow public to create
    read: ({ req: { user } }) => Boolean(user), // Only logged in users can read
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      label: 'Họ và tên',
    },
    {
      name: 'phone',
      type: 'text',
      required: true,
      label: 'Số điện thoại',
    },
    {
      name: 'email',
      type: 'email',
      required: true,
      label: 'Email',
    },
    {
      name: 'message',
      type: 'textarea',
      required: true,
      label: 'Nội dung',
    },
    {
      name: 'location',
      type: 'relationship',
      relationTo: 'locations',
      label: 'Chi nhánh quan tâm',
    },
    {
      name: 'service',
      type: 'relationship',
      relationTo: 'categories',
      label: 'Dịch vụ quan tâm',
    },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'new',
      options: [
        { label: 'Mới', value: 'new' },
        { label: 'Đang mở', value: 'open' },
        { label: 'Đang chờ khách', value: 'pending' },
        { label: 'Đã liên hệ', value: 'contacted' },
        { label: 'Đã xử lý', value: 'resolved' },
      ],
    },
    {
      name: 'priority',
      type: 'select',
      options: [
        { label: 'Thấp', value: 'low' },
        { label: 'Trung bình', value: 'medium' },
        { label: 'Cao', value: 'high' },
        { label: 'Khẩn cấp', value: 'urgent' },
      ],
    },
    {
      name: 'assignedAgent',
      type: 'relationship',
      relationTo: 'staff',
    },
    {
      name: 'source',
      type: 'select',
      defaultValue: 'contact_form',
      options: [
        { label: 'Contact Form', value: 'contact_form' },
        { label: 'Email', value: 'email' },
      ],
    },
    {
      name: 'aiAnalysis',
      type: 'group',
      fields: [
        { name: 'sentiment', type: 'text' },
        { name: 'suggestedCategory', type: 'text' },
      ],
    },
    {
      name: 'replies',
      type: 'array',
      fields: [
        { name: 'content', type: 'textarea', required: true },
        { name: 'sender', type: 'relationship', relationTo: 'staff' },
        { name: 'sentAt', type: 'date', defaultValue: () => new Date().toISOString() }
      ]
    }
  ],
};
