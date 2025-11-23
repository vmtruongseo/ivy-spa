import { CollectionConfig } from 'payload/types';

const Galleries: CollectionConfig = {
  slug: 'galleries',
  labels: {
    singular: 'Before/After Gallery',
    plural: 'Before/After Galleries',
  },
  admin: {
    useAsTitle: 'title',
    group: 'Content',
    defaultColumns: ['title', 'service', 'patientAge'],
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
      name: 'service',
      type: 'relationship',
      relationTo: 'services',
      required: true,
    },
    {
      type: 'row',
      fields: [
        {
          name: 'beforeImage',
          type: 'upload',
          relationTo: 'media',
        },
        {
          name: 'beforeImageUrl',
          type: 'text',
        },
        {
          name: 'afterImage',
          type: 'upload',
          relationTo: 'media',
        },
        {
          name: 'afterImageUrl',
          type: 'text',
        },
      ],
    },
    {
      name: 'description',
      type: 'textarea',
      localized: true,
    },
    {
      type: 'row',
      fields: [
        {
          name: 'patientAge',
          type: 'number',
        },
        {
          name: 'treatmentDuration',
          type: 'text',
          localized: true,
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
  ],
};

export default Galleries;
