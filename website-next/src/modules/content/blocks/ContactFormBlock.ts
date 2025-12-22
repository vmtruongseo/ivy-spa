import { Block } from 'payload';

export const ContactFormBlock: Block = {
  slug: 'contactForm',
  labels: {
    singular: 'Contact Form',
    plural: 'Contact Forms',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      localized: true,
      defaultValue: 'Gửi Tin Nhắn'
    },
    {
      name: 'heading',
      type: 'text',
      localized: true,
      admin: {
        description: 'Legacy heading field (for compatibility)',
      },
    },
    {
      name: 'subheading',
      type: 'textarea',
      localized: true,
      admin: {
        description: 'Legacy subheading field (for compatibility)',
      },
    },
    {
      name: 'description',
      type: 'textarea',
      localized: true,
      defaultValue: 'Điền thông tin bên dưới và chúng tôi sẽ phản hồi trong vòng 24 giờ'
    }
  ],
};
