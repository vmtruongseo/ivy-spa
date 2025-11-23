import { CollectionConfig } from 'payload/types';

const Aftercare: CollectionConfig = {
  slug: 'aftercare',
  admin: {
    useAsTitle: 'serviceName', // We might need a virtual field or just use ID if service is relation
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
