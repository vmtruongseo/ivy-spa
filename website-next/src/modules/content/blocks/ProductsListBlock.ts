import { Block } from 'payload';

export const ProductsListBlock: Block = {
  slug: 'productsList',
  labels: {
    singular: 'Products List Section',
    plural: 'Products List Sections',
  },
  fields: [
    {
      name: 'heading',
      type: 'text',
      localized: true,
      defaultValue: 'Sản Phẩm Chăm Sóc',
    },
    {
      name: 'subheading',
      type: 'text',
      localized: true,
      defaultValue: 'Các sản phẩm chất lượng cao được sử dụng tại IVY Spa',
    },
  ],
};
