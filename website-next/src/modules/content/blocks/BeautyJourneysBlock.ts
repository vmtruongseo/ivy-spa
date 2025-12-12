import { Block } from 'payload';

export const BeautyJourneysBlock: Block = {
  slug: 'beautyJourneys',
  labels: {
    singular: 'Beauty Journeys Section',
    plural: 'Beauty Journeys Sections',
  },
  fields: [
    {
      name: 'heading',
      type: 'text',
      localized: true,
      defaultValue: 'Hành Trình Làm Đẹp',
    },
    {
      name: 'subheading',
      type: 'text',
      localized: true,
      defaultValue: 'Theo dõi quá trình thay đổi ngoạn mục của khách hàng',
    },
    {
      name: 'limit',
      type: 'number',
      defaultValue: 6,
    },
  ],
};
