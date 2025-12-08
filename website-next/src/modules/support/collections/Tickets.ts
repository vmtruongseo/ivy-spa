import { CollectionConfig } from 'payload';
import { isAdmin, isAdminOrManager } from '@/lib/access';

const Tickets: CollectionConfig = {
  slug: 'tickets',
  labels: {
    singular: {
      en: 'Support Ticket',
      vi: 'Yêu cầu hỗ trợ',
    },
    plural: {
      en: 'Support Tickets',
      vi: 'Yêu cầu hỗ trợ',
    },
  },
  admin: {
    useAsTitle: 'subject',
    group: 'Support',
    defaultColumns: ['subject', 'customer', 'status', 'priority', 'assignedTo'],
  },
  access: {
    read: async ({ req }) => {
      const hasAccess = await isAdminOrManager({ req });
      if (hasAccess) return true;
      return {
        'customer.id': {
          equals: req.user?.id,
        },
      };
    },
    create: () => true,
    update: isAdminOrManager,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'subject',
      type: 'text',
      required: true,
      label: {
        en: 'Subject',
        vi: 'Tiêu đề',
      },
    },
    {
      name: 'customer',
      type: 'relationship',
      relationTo: 'customers',
      required: true,
      label: {
        en: 'Customer',
        vi: 'Khách hàng',
      },
    },
    {
      name: 'status',
      type: 'select',
      options: [
        { label: { en: 'Open', vi: 'Mở' }, value: 'open' },
        { label: { en: 'In Progress', vi: 'Đang xử lý' }, value: 'in-progress' },
        { label: { en: 'Resolved', vi: 'Đã giải quyết' }, value: 'resolved' },
        { label: { en: 'Closed', vi: 'Đóng' }, value: 'closed' },
      ],
      defaultValue: 'open',
      label: {
        en: 'Status',
        vi: 'Trạng thái',
      },
    },
    {
      name: 'priority',
      type: 'select',
      options: [
        { label: { en: 'Low', vi: 'Thấp' }, value: 'low' },
        { label: { en: 'Medium', vi: 'Trung bình' }, value: 'medium' },
        { label: { en: 'High', vi: 'Cao' }, value: 'high' },
        { label: { en: 'Urgent', vi: 'Khẩn cấp' }, value: 'urgent' },
      ],
      defaultValue: 'medium',
      label: {
        en: 'Priority',
        vi: 'Mức độ ưu tiên',
      },
    },
    {
      name: 'assignedTo',
      type: 'relationship',
      relationTo: 'users',
      filterOptions: {
        role: { in: ['admin', 'manager', 'support'] },
      },
      label: {
        en: 'Assigned To',
        vi: 'Giao cho',
      },
    },
    {
      name: 'description',
      type: 'richText',
      label: {
        en: 'Description',
        vi: 'Mô tả chi tiết',
      },
    },
    {
      name: 'attachments',
      type: 'upload',
      relationTo: 'media',
      label: {
        en: 'Attachments',
        vi: 'Đính kèm',
      },
    },
    {
      name: 'messages',
      type: 'array',
      label: {
        en: 'Messages',
        vi: 'Tin nhắn',
      },
      fields: [
        {
          name: 'sender',
          type: 'relationship',
          relationTo: 'users',
          required: true,
        },
        {
          name: 'content',
          type: 'textarea',
          required: true,
        },
        {
          name: 'timestamp',
          type: 'date',
          defaultValue: () => new Date().toISOString(),
        },
      ],
    },
  ],
};

export default Tickets;
