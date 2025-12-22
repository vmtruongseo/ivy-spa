import { Block } from 'payload';

export const ServiceMatrixBlock: Block = {
  slug: 'serviceMatrix',
  labels: {
    singular: 'Service Matrix',
    plural: 'Service Matrices',
  },
  fields: [
    {
      name: 'heading',
      type: 'text',
      localized: true,
      defaultValue: 'Danh Mục Dịch Vụ',
    },
    {
      name: 'subheading',
      type: 'text',
      localized: true,
      defaultValue: 'Khám phá các giải pháp làm đẹp toàn diện',
    },
    {
      name: 'categories',
      type: 'relationship',
      relationTo: 'categories',
      hasMany: true,
      admin: {
        description: 'Select categories to display. Leave empty to show all service categories.',
      },
    },
    {
      name: 'imageAspectRatio',
      type: 'select',
      defaultValue: '4/3',
      options: [
        { label: 'Square (1:1)', value: '1/1' },
        { label: 'Portrait (3:4)', value: '3/4' },
        { label: 'Landscape (4:3)', value: '4/3' },
        { label: 'Wide (16:9)', value: '16/9' },
      ],
      admin: {
        description: 'Aspect ratio for the category card images',
      },
    },
  ],
};
