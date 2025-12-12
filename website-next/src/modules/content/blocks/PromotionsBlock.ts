import { Block } from 'payload';

export const PromotionsBlock: Block = {
  slug: 'promotions',
  labels: {
    singular: 'Promotions Carousel',
    plural: 'Promotions Carousels',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      localized: true,
      defaultValue: 'Special Offers',
    },
    {
      name: 'items',
      type: 'relationship',
      relationTo: ['coupons', 'promotions'],
      hasMany: true,
    }
  ],
};
