import { Block } from 'payload';

export const CertificatesBlock: Block = {
  slug: 'certificates',
  labels: {
    singular: 'Certificates Section',
    plural: 'Certificates Sections',
  },
  fields: [
    {
      name: 'heading',
      type: 'text',
      localized: true,
      defaultValue: 'Chứng Nhận & Giải Thưởng',
    },
    {
      name: 'images',
      type: 'array',
      fields: [
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          required: true,
        },
        {
          name: 'caption',
          type: 'text',
          localized: true,
        },
      ],
    },
  ],
};
