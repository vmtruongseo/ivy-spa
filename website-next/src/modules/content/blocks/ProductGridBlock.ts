import { Block } from 'payload';

export const ProductGridBlock: Block = {
  slug: 'productGrid',
  labels: {
    singular: 'Product Grid Section',
    plural: 'Product Grid Sections',
  },
  fields: [
    {
      name: 'heading',
      type: 'text',
      localized: true,
    },
    {
      name: 'category',
      type: 'relationship',
      relationTo: 'categories',
      filterOptions: {
        type: {
          equals: 'product',
        },
      },
    },
    {
      name: 'limit',
      type: 'number',
      defaultValue: 8,
    },
  ],
};
