import { Block } from 'payload';

export const TrackOrderBlock: Block = {
  slug: 'trackOrder',
  labels: {
    singular: 'Track Order Section',
    plural: 'Track Order Sections',
  },
  fields: [
    {
      name: 'heading',
      type: 'text',
      localized: true,
      defaultValue: 'Track Your Order',
    },
    {
      name: 'description',
      type: 'textarea',
      localized: true,
      defaultValue: 'Enter your order ID to check the status.',
    },
  ],
};
