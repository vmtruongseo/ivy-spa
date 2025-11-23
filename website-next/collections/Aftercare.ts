import { CollectionConfig } from 'payload';

const Aftercare: CollectionConfig = {
  slug: 'aftercare',
  labels: {
    singular: 'Aftercare',
    plural: 'Aftercare',
  },
  admin: {
    useAsTitle: 'title', // Changed from serviceName to title
    group: 'Content',
    defaultColumns: ['service', 'updatedAt'],
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'service',
      type: 'relationship',
      relationTo: 'services',
      required: true,
      unique: true, // One aftercare guide per service
    },
    {
      name: 'title',
      type: 'text',
      localized: true,
    },
    {
      name: 'description',
      type: 'richText',
      localized: true,
    },
    {
      name: 'instructions',
      type: 'array',
      fields: [
        {
          name: 'timeline',
          type: 'text',
          localized: true,
        },
        {
          name: 'dos',
          type: 'array',
          fields: [
            {
              name: 'item',
              type: 'text',
              localized: true,
            },
          ],
        },
        {
          name: 'donts',
          type: 'array',
          fields: [
            {
              name: 'item',
              type: 'text',
              localized: true,
            },
          ],
        },
      ],
    },
    {
      name: 'emergencyContact',
      type: 'richText',
      localized: true,
      admin: {
        description: 'Specific contact info for complications related to this service',
      },
    },
  ],
};

export default Aftercare;
