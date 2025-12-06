import { CollectionConfig } from 'payload';
import { isAdmin, isBranchManager } from '@/lib/access';
import { triggerAISync } from '@/src/modules/support/hooks/triggerAISync';

const Products: CollectionConfig = {
  slug: 'products',
  labels: {
    singular: 'Product',
    plural: 'Products',
  },
  admin: {
    useAsTitle: 'name',
    group: 'Content',
    defaultColumns: ['name', 'category', 'brand', 'price', 'inStock'],
    preview: (doc) => {
      return `${process.env.NEXT_PUBLIC_SERVER_URL}/products/${doc.slug}`
    },
  },
  access: {
    read: ({ req: { user } }) => {
      if (user) return true; // Authenticated users (staff) can see all
      return {
        isInternal: {
          not_equals: true,
        },
      };
    },
    create: async (args) => (await isAdmin(args)) || (await isBranchManager(args)),
    update: async (args) => (await isAdmin(args)) || (await isBranchManager(args)),
    delete: isAdmin,
  },
  hooks: {
    afterChange: [triggerAISync],
  },
  indexes: [
    {
      fields: ['category', 'name'],
    },
    {
      fields: ['sku'],
    },
    {
      fields: ['barcode'],
    },
  ],
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      localized: true,
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'isInternal',
      type: 'checkbox',
      label: 'Internal Product (Not Public)',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description: 'If checked, this product (e.g., Medicine) will NOT appear on the public website.',
      },
    },
    {
      name: 'sku',
      type: 'text',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'barcode',
      type: 'text',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'category',
      type: 'relationship',
      relationTo: 'categories', // Assuming product categories might share or be separate. For now linking to categories.
      required: true,
    },
    {
      name: 'brand',
      type: 'text',
    },
    {
      type: 'row',
      fields: [
        {
          name: 'price',
          type: 'number',
          required: true,
        },
        {
          name: 'originalPrice',
          type: 'number',
        },
        {
          name: 'currency',
          type: 'text',
          defaultValue: 'CAD',
        },
      ],
    },
    {
      name: 'inventoryItem',
      type: 'relationship',
      relationTo: 'inventory-items',
      admin: {
        position: 'sidebar',
        description: 'Link to inventory item for stock tracking',
      },
    },
    {
      name: 'manageStock',
      type: 'checkbox',
      label: 'Manage Stock?',
      defaultValue: true,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'stockQuantity',
      type: 'number',
      label: 'Stock Quantity',
      admin: {
        condition: (data) => data.manageStock,
      },
    },
    {
      name: 'lowStockThreshold',
      type: 'number',
      label: 'Low Stock Threshold',
      defaultValue: 5,
      admin: {
        condition: (data) => data.manageStock,
      },
    },
    {
      name: 'expiryDate',
      type: 'date',
      label: 'Expiry Date',
      admin: {
        position: 'sidebar',
        description: 'Optional: Track product expiration',
      },
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'imageUrl',
      type: 'text',
    },
    {
      name: 'images',
      type: 'array',
      fields: [
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
        },
      ],
    },
    {
      name: 'description',
      type: 'richText',
      localized: true,
    },
    {
      name: 'shortDescription',
      type: 'textarea',
      localized: true,
    },
    {
      name: 'ingredients',
      type: 'textarea',
      localized: true,
    },
    {
      name: 'howToUse',
      type: 'textarea',
      localized: true,
    },
    {
      type: 'row',
      fields: [
        {
          name: 'volume',
          type: 'text',
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'inStock',
          type: 'checkbox',
          defaultValue: true,
        },
        {
          name: 'featured',
          type: 'checkbox',
          defaultValue: false,
        },
        {
          name: 'bestseller',
          type: 'checkbox',
          defaultValue: false,
        },
        {
          name: 'new',
          type: 'checkbox',
          defaultValue: false,
        },
      ],
    },
    {
      name: 'tags',
      type: 'array',
      fields: [
        {
          name: 'tag',
          type: 'text',
        },
      ],
    },
    {
      name: 'rating',
      type: 'number',
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'reviewCount',
      type: 'number',
      admin: {
        readOnly: true,
      },
    },
  ],
};

export default Products;
