import { CollectionConfig } from 'payload';

const BeautyJourneys: CollectionConfig = {
  slug: 'beauty-journeys',
  labels: {
    singular: 'Beauty Journey',
    plural: 'Beauty Journeys',
  },
  admin: {
    useAsTitle: 'title',
    group: 'Content',
    defaultColumns: ['title', 'customerName', 'service'],
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      localized: true,
    },
    {
      name: 'customerName',
      type: 'text',
      required: true,
    },
    {
      name: 'customerAvatar',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'summary',
      type: 'textarea',
      localized: true,
    },
    {
      name: 'beforeImage',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'afterImage',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'duration',
      type: 'text', // e.g. "6 months"
    },
    {
      name: 'totalTreatments',
      type: 'number',
    },
    {
      name: 'keyResults',
      type: 'array',
      fields: [
        {
          name: 'result',
          type: 'text',
          localized: true,
        },
      ],
    },
    {
      name: 'service',
      type: 'relationship',
      relationTo: 'services',
      hasMany: true,
    },
    {
      name: 'expert',
      type: 'relationship',
      relationTo: 'staff',
    },
    {
      name: 'steps',
      type: 'array',
      fields: [
        {
          name: 'date',
          type: 'date',
          required: true,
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
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
        },
      ],
    },
    {
      name: 'outcome',
      type: 'richText',
      localized: true,
    },
    {
      name: 'featured',
      type: 'checkbox',
      defaultValue: false,
    },
  ],
};

export default BeautyJourneys;
