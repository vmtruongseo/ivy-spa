import { CollectionConfig } from 'payload';
import { isAdmin } from '@/lib/access';

const Services: CollectionConfig = {
  slug: 'services',
  labels: {
    singular: 'Service',
    plural: 'Services',
  },
  admin: {
    useAsTitle: 'name',
    group: 'Content',
    defaultColumns: ['name', 'category', 'price', 'image'],
    preview: (doc) => {
      return `${process.env.NEXT_PUBLIC_SERVER_URL}/services/${doc.slug}`
    },
  },
  access: {
    read: () => true,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      localized: true, // Enable i18n
    },
    {
      name: 'price',
      type: 'number',
      required: true,
    },
    {
      name: 'category',
      type: 'relationship',
      relationTo: 'categories',
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'imageUrl',
      type: 'text', // For migration purposes
    },
    {
      name: 'description',
      type: 'richText',
      localized: true,
    },
    {
      name: 'duration',
      type: 'number',
      required: true,
      admin: {
        description: 'Duration in minutes',
      },
    },
    {
      name: 'frequency',
      type: 'number',
      admin: {
        description: 'Recommended frequency in weeks (for re-booking reminders)',
        position: 'sidebar',
      },
    },
    {
      name: 'isFree',
      type: 'checkbox',
    },
    {
      name: 'isFirstTimeOnly',
      type: 'checkbox',
    },
    {
      name: 'highlights',
      type: 'array',
      fields: [
        {
          name: 'icon',
          type: 'text',
        },
        {
          name: 'text',
          type: 'text',
          localized: true,
        },
      ],
    },
    {
      name: 'benefits',
      type: 'array',
      fields: [
        {
          name: 'icon',
          type: 'text',
        },
        {
          name: 'title',
          type: 'text',
          localized: true,
        },
        {
          name: 'description',
          type: 'textarea',
          localized: true,
        },
      ],
    },
    {
      name: 'consumables',
      type: 'array',
      label: 'Bill of Materials (Consumables)',
      admin: {
        description: 'Inventory items consumed when this service is performed',
      },
      fields: [
        {
          name: 'item',
          type: 'relationship',
          relationTo: 'inventory-items',
          required: true,
        },
        {
          name: 'quantity',
          type: 'number',
          required: true,
          min: 0,
          admin: {
            description: 'Amount consumed (e.g., 5ml, 1pc)',
          },
        },
      ],
    },
    {
      name: 'slug',
      type: 'text',
      admin: {
        position: 'sidebar',
      },
      hooks: {
        beforeValidate: [
          ({ value, data }) => {
            if (!value && data?.name) {
              // Simple slug generation fallback
              return (data.name as string)
                .toLowerCase()
                .replace(/ /g, '-')
                .replace(/[^\w-]+/g, '');
            }
            return value;
          },
        ],
      },
    },
    {
      name: 'isPopular',
      type: 'checkbox',
      label: 'Popular Service (Best Seller)',
      defaultValue: false,
      admin: {
        position: 'sidebar',
      },
    },
  ],
};
export default Services;
