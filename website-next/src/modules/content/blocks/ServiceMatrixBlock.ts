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
  ],
};
