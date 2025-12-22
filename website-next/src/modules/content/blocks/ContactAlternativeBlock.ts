import { Block } from 'payload';

export const ContactAlternativeBlock: Block = {
  slug: 'contactAlternative',
  labels: {
    singular: 'Contact Alternative',
    plural: 'Contact Alternatives',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      localized: true,
      defaultValue: 'Kênh Hỗ Trợ Khác'
    },
    {
      name: 'heading',
      type: 'text',
      localized: true,
      label: 'Heading',
    },
    {
      name: 'subheading',
      type: 'text',
      localized: true,
      label: 'Subheading',
    },
  ],
};
