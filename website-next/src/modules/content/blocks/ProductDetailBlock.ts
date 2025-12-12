import { Block } from 'payload';

export const ProductDetailBlock: Block = {
  slug: 'productDetail',
  labels: {
    singular: 'Product Detail Section',
    plural: 'Product Detail Sections',
  },
  fields: [
    {
      name: 'product',
      type: 'relationship',
      relationTo: 'products',
      required: true,
    },
    {
      name: 'showRelated',
      type: 'checkbox',
      defaultValue: true,
      label: 'Show Related Products',
    },
  ],
};
