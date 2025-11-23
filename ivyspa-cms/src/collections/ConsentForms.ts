import { CollectionConfig } from 'payload/types';

const ConsentForms: CollectionConfig = {
  slug: 'consent-forms',
  admin: {
    useAsTitle: 'title',
    group: 'Operations',
    defaultColumns: ['title', 'version', 'updatedAt'],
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
      name: 'description',
      type: 'richText',
      localized: true,
    },
    {
      name: 'content',
      type: 'richText',
      required: true,
      localized: true,
    },
    {
      name: 'version',
      type: 'text',
      required: true,
      defaultValue: '1.0',
    },
    {
      name: 'requiredSignatures',
      type: 'select',
      options: [
        { label: 'Client Only', value: 'client' },
        { label: 'Client & Staff', value: 'both' },
      ],
      defaultValue: 'client',
    },
    {
      name: 'validityPeriod',
      type: 'number',
      admin: {
        description: 'Number of days this form is valid for (e.g., 365)',
      },
    },
    {
      name: 'relatedServices',
      type: 'relationship',
      relationTo: 'services',
      hasMany: true,
    },
  ],
};

export default ConsentForms;
