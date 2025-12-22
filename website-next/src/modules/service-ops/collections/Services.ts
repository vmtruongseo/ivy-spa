import { CollectionConfig } from 'payload';
import { isAdmin } from '@/lib/access';
import { auditLogAfterChange, auditLogAfterDelete } from '@/src/modules/core/hooks/auditLog';
import { triggerAISync } from '@/src/modules/support/hooks/triggerAISync';
import { triggerAdSync } from '@/src/modules/marketing/hooks/triggerAdSync';

const Services: CollectionConfig = {
  slug: 'services',
  labels: {
    singular: 'Service',
    plural: 'Services',
  },
  admin: {
    useAsTitle: 'name',
    group: 'Service Ops', // Changed from Content
    defaultColumns: ['order', 'name', 'category', 'price', 'image'],
    preview: (doc) => {
      return `${process.env.NEXT_PUBLIC_SERVER_URL}/services/${doc.slug}`
    },
  },
  access: {
    read: ({ req: { user } }) => {
      if (user) return true;

      return {
        or: [
          {
            isInternal: {
              equals: false,
            },
          },
          {
            isInternal: {
              exists: false,
            },
          },
        ],
      }
    },
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  hooks: {
    afterChange: [auditLogAfterChange, triggerAISync, triggerAdSync],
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
      name: 'isInternal',
      type: 'checkbox',
      label: 'Internal Service (Not Public)',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description: 'If checked, this service will NOT appear on the public website.',
      },
    },
    {
      name: 'isActive',
      type: 'checkbox',
      label: 'Active',
      defaultValue: true,
      admin: {
        position: 'sidebar',
        description: 'If unchecked, this service will be hidden from listings.',
      },
    },
    {
      name: 'isFeatured',
      type: 'checkbox',
      label: 'Featured',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description: 'Show this service in featured sections.',
      },
    },
    {
      name: 'isBestSeller',
      type: 'checkbox',
      label: 'Best Seller',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description: 'Mark as a best-selling service.',
      },
    },
    {
      name: 'classification',
      type: 'select',
      required: true,
      defaultValue: 'wellness',
      options: [
        { label: 'Wellness (Spa/Relax)', value: 'wellness' },
        { label: 'Clinical (Medical/Treatment)', value: 'clinical' },
      ],
      admin: {
        description: 'Clinical services require EMR & Consent Forms. Wellness services are simplified.',
      },
    },
    {
      name: 'capacityConfig',
      type: 'group',
      label: 'Capacity & Multi-tasking',
      admin: {
        description: 'Configure how much staff attention this service requires.',
      },
      fields: [
        {
          name: 'cost',
          type: 'number',
          defaultValue: 1.0,
          min: 0.0,
          max: 1.0,
          admin: {
            description: 'Attention Cost (0.0 - 1.0). 1.0 = Full Attention (Cannot multi-task). 0.1 = Passive (e.g. Numbing).',
          },
        },
        {
          name: 'allowOverlap',
          type: 'checkbox',
          label: 'Allow Overlap',
          defaultValue: false,
          admin: {
            description: 'If checked, staff can take another booking during passive phases of this service.',
          },
        },
        {
          name: 'phases',
          type: 'array',
          label: 'Service Phases (Advanced)',
          fields: [
            {
              name: 'name',
              type: 'text',
              required: true,
            },
            {
              name: 'duration',
              type: 'number',
              required: true,
              min: 1,
              admin: {
                description: 'Duration in minutes',
              },
            },
            {
              name: 'cost',
              type: 'number',
              defaultValue: 1.0,
              min: 0.0,
              max: 1.0,
            },
          ],
        },
      ],
    },
    {
      name: 'contraindications',
      type: 'select',
      hasMany: true,
      label: 'Safety Contraindications',
      admin: {
        description: 'Select conditions that make this service UNSAFE for the patient.',
      },
      options: [
        { label: 'Pregnancy', value: 'pregnancy' },
        { label: 'Breastfeeding', value: 'breastfeeding' },
        { label: 'Pacemaker', value: 'pacemaker' },
        { label: 'Metal Implants', value: 'metal_implants' },
        { label: 'Keloid Scarring', value: 'keloid_scarring' },
        { label: 'Accutane (Last 6 months)', value: 'accutane' },
        { label: 'Retin-A/Retinol (Last 7 days)', value: 'retin_a' },
        { label: 'Recent Surgery', value: 'recent_surgery' },
      ]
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
      name: 'order',
      type: 'number',
      index: true,
      admin: {
        position: 'sidebar',
        description: 'Sort Order (0, 1, 2...)',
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
          relationTo: 'products',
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
