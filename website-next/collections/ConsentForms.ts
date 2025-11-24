import { CollectionConfig } from 'payload';

const ConsentForms: CollectionConfig = {
  slug: 'consent-forms',
  labels: {
    singular: 'Consent Form',
    plural: 'Consent Forms',
  },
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
      name: 'isRequiredForAllServices',
      type: 'checkbox',
      label: 'Required for ALL Services',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description: 'If checked, this form will be required for every booking regardless of service.',
      },
    },
    {
      name: 'requiredServices',
      type: 'relationship',
      relationTo: 'services',
      hasMany: true,
      index: true,
      admin: {
        position: 'sidebar',
        description: 'Select services that require this consent form (ignored if "Required for ALL" is checked)',
        condition: (data) => !data.isRequiredForAllServices,
      },
    },
    {
      name: 'requiredCategories',
      type: 'relationship',
      relationTo: 'categories',
      hasMany: true,
      index: true,
      admin: {
        position: 'sidebar',
        description: 'Select categories that require this consent form (e.g. All Facials)',
        condition: (data) => !data.isRequiredForAllServices,
      },
    },
    {
      name: 'isActive',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        position: 'sidebar',
      },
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
