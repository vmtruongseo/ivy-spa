import { CollectionConfig } from 'payload';
import { isAdmin } from '@/lib/access';
import { auditLogAfterChange, auditLogAfterDelete } from '@/src/modules/core/hooks/auditLog';
import { triggerAISync } from '@/src/modules/support/hooks/triggerAISync';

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
  hooks: {
    afterChange: [auditLogAfterChange, triggerAISync],
    afterDelete: [auditLogAfterDelete],
  },
  indexes: [
    {
      fields: ['category', 'name'],
    },
  ],
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      localized: true, // Enable i18n
    },
    {
      name: 'slug',
      type: 'text',
      unique: true,
      admin: {
        position: 'sidebar',
      },
      hooks: {
        beforeValidate: [
          ({ value, data }) => {
            if (!value && data?.name) {
              return data.name.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');
            }
            return value;
          },
        ],
      },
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
      name: 'isPopular',
      type: 'checkbox',
      label: 'Popular Service (Best Seller)',
      defaultValue: false,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'process',
      type: 'array',
      label: 'Service Process',
      fields: [
        {
          name: 'title',
          type: 'text',
          localized: true,
          required: true,
        },
        {
          name: 'description',
          type: 'textarea',
          localized: true,
        },
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
        },
      ],
    },
    {
      name: 'faqs',
      type: 'array',
      label: 'FAQs',
      fields: [
        {
          name: 'question',
          type: 'text',
          localized: true,
          required: true,
        },
        {
          name: 'answer',
          type: 'textarea',
          localized: true,
          required: true,
        },
      ],
    },
    {
      name: 'relatedServices',
      type: 'relationship',
      relationTo: 'services',
      hasMany: true,
      label: 'Related Services',
      admin: {
        position: 'sidebar',
      },
    },
  ],
};
export default Services;
