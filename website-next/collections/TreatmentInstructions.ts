import { CollectionConfig } from 'payload';
// import { lexicalEditor } from '@payloadcms/richtext-lexical';

const TreatmentInstructions: CollectionConfig = {
  slug: 'treatment-instructions',
  labels: {
    singular: 'Treatment Instruction',
    plural: 'Treatment Instructions',
  },
  admin: {
    useAsTitle: 'title',
    group: 'Content',
    defaultColumns: ['title', 'type', 'service'],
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
      name: 'type',
      type: 'select',
      required: true,
      options: [
        { label: 'Pre-Treatment', value: 'pre-treatment' },
        { label: 'After-Care', value: 'after-care' },
      ],
    },
    {
      name: 'service',
      type: 'relationship',
      relationTo: 'services',
      required: false,
      hasMany: true, // One instruction can apply to multiple services
      admin: {
        description: 'Select specific services this instruction applies to',
      },
    },
    {
      name: 'category',
      type: 'relationship',
      relationTo: 'categories',
      required: false,
      hasMany: true,
      admin: {
        description: 'Select categories this instruction applies to (e.g., All Facials)',
      },
    },
    // {
    //   name: 'description',
    //   type: 'richText',
    //   localized: true,
    // },
    {
      name: 'description_text',
      type: 'textarea',
      localized: true,
      admin: {
        description: 'Description (Text Only)',
      },
    },
    {
      name: 'instructions',
      type: 'array',
      fields: [
        {
          name: 'timeline',
          type: 'text',
          localized: true,
          admin: {
            description: 'e.g., "24 hours before", "Immediately after"',
          },
        },
        // {
        //   name: 'content',
        //   type: 'richText',
        //   localized: true,
        // },
        {
          name: 'content_text',
          type: 'textarea',
          localized: true,
        },
      ],
    },
    // {
    //   name: 'emergencyContact',
    //   type: 'richText',
    //   localized: true,
    //   admin: {
    //     condition: (data, siblingData) => siblingData?.type === 'after-care',
    //     description: 'Specific contact info for complications',
    //   },
    // },
    {
      name: 'emergencyContact_text',
      type: 'textarea',
      localized: true,
      admin: {
        condition: (data, siblingData) => siblingData?.type === 'after-care',
        description: 'Specific contact info for complications',
      },
    },
  ],
};

export default TreatmentInstructions;
