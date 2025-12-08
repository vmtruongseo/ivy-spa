import { CollectionConfig } from 'payload';
import { isAdmin, isAdminOrManager } from '@/lib/access';

const FAQs: CollectionConfig = {
  slug: 'faqs',
  labels: {
    singular: {
      en: 'FAQ',
      vi: 'Câu hỏi thường gặp',
    },
    plural: {
      en: 'FAQs',
      vi: 'Câu hỏi thường gặp',
    },
  },
  admin: {
    useAsTitle: 'question',
    group: 'Content',
    defaultColumns: ['question', 'category', 'order'],
  },
  access: {
    read: () => true,
    create: isAdminOrManager,
    update: isAdminOrManager,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'question',
      type: 'text',
      required: true,
      localized: true,
      label: {
        en: 'Question',
        vi: 'Câu hỏi',
      },
    },
    {
      name: 'answer',
      type: 'richText',
      required: true,
      localized: true,
      label: {
        en: 'Answer',
        vi: 'Câu trả lời',
      },
    },
    {
      name: 'category',
      type: 'select',
      options: [
        { label: { en: 'General', vi: 'Chung' }, value: 'general' },
        { label: { en: 'Services', vi: 'Dịch vụ' }, value: 'services' },
        { label: { en: 'Booking', vi: 'Đặt lịch' }, value: 'booking' },
        { label: { en: 'Payment', vi: 'Thanh toán' }, value: 'payment' },
        { label: { en: 'Aftercare', vi: 'Chăm sóc sau điều trị' }, value: 'aftercare' },
      ],
      defaultValue: 'general',
      label: {
        en: 'Category',
        vi: 'Danh mục',
      },
    },
    {
      name: 'order',
      type: 'number',
      defaultValue: 0,
      label: {
        en: 'Order',
        vi: 'Thứ tự',
      },
    },
  ],
};

export default FAQs;
