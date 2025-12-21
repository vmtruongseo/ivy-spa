import { Block } from 'payload';

export const FAQBlock: Block = {
  slug: 'faq',
  labels: {
    singular: 'FAQ Section',
    plural: 'FAQ Sections',
  },
  fields: [
    {
      name: 'heading',
      type: 'text',
      localized: true,
      defaultValue: 'Câu Hỏi Thường Gặp',
    },
    {
      name: 'subheading',
      type: 'text',
      localized: true,
      defaultValue: 'Giải đáp thắc mắc về dịch vụ tại IVY Beauty & Spa',
    },
    {
      name: 'source',
      type: 'select',
      defaultValue: 'manual',
      options: [
        { label: 'Manual Input', value: 'manual' },
        { label: 'From Collection', value: 'collection' },
      ],
      admin: {
        // layout: 'horizontal', // Removed to fix lint error
      },
    },
    {
      name: 'questions',
      type: 'array',
      admin: {
        condition: (_, siblingData) => siblingData.source === 'manual',
      },
      fields: [
        {
          name: 'question',
          type: 'text',
          localized: true,
          required: true,
        },
        {
          name: 'answer',
          type: 'richText',
          localized: true,
          required: true,
        },
      ],
    },
    {
      name: 'selectedCategories',
      type: 'select',
      hasMany: true,
      admin: {
        condition: (_, siblingData) => siblingData.source === 'collection',
        description: 'Leave empty to show all categories',
      },
      options: [
        { label: { en: 'General', vi: 'Chung' }, value: 'general' },
        { label: { en: 'Services', vi: 'Dịch vụ' }, value: 'services' },
        { label: { en: 'Booking', vi: 'Đặt lịch' }, value: 'booking' },
        { label: { en: 'Payment', vi: 'Thanh toán' }, value: 'payment' },
        { label: { en: 'Aftercare', vi: 'Chăm sóc' }, value: 'aftercare' },
      ],
    },
    {
      name: 'limit',
      type: 'number',
      defaultValue: 10,
      admin: {
        condition: (_, siblingData) => siblingData.source === 'collection',
      },
    },
  ],
};
