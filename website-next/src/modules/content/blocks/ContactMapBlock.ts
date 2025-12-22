import { Block } from 'payload';

export const ContactMapBlock: Block = {
  slug: 'contactMap',
  labels: {
    singular: 'Contact Map',
    plural: 'Contact Maps',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      localized: true,
      defaultValue: 'Bản Đồ Chi Nhánh'
    },
    {
      name: 'heading',
      type: 'text',
      localized: true,
      label: 'Heading',
    },
  ],
};
