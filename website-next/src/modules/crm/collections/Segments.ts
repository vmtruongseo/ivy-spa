import { CollectionConfig } from 'payload'

const Segments: CollectionConfig = {
  slug: 'segments',
  admin: {
    group: 'CRM',
    useAsTitle: 'name',
    defaultColumns: ['name', 'type', 'customerCount', 'lastSync'],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'description',
      type: 'textarea',
    },
    {
      name: 'type',
      type: 'select',
      options: [
        { label: 'Manual', value: 'manual' },
        { label: 'Dynamic', value: 'dynamic' },
      ],
      defaultValue: 'manual',
    },
    {
      name: 'criteria',
      type: 'json',
      admin: {
        description: 'JSON criteria for dynamic segments (e.g., { "minSpent": 1000000 })',
        condition: (data) => data.type === 'dynamic',
      },
    },
    {
      name: 'customers',
      type: 'relationship',
      relationTo: 'customers',
      hasMany: true,
      admin: {
        condition: (data) => data.type === 'manual',
      },
    },
    {
      name: 'customerCount',
      type: 'number',
      admin: {
        readOnly: true,
      },
    },
    {
      type: 'collapsible',
      label: 'Ad Platform Sync',
      fields: [
        {
          name: 'facebook',
          type: 'group',
          fields: [
            {
              name: 'enabled',
              type: 'checkbox',
              label: 'Sync to Facebook',
            },
            {
              name: 'audienceId',
              type: 'text',
              label: 'Custom Audience ID',
              admin: {
                condition: (_, siblingData) => siblingData?.enabled,
              },
            },
            {
              name: 'lastSync',
              type: 'date',
              admin: {
                readOnly: true,
              },
            },
          ],
        },
        {
          name: 'google',
          type: 'group',
          fields: [
            {
              name: 'enabled',
              type: 'checkbox',
              label: 'Sync to Google Ads',
            },
            {
              name: 'audienceListId',
              type: 'text',
              label: 'Customer Match List ID',
              admin: {
                condition: (_, siblingData) => siblingData?.enabled,
              },
            },
            {
              name: 'lastSync',
              type: 'date',
              admin: {
                readOnly: true,
              },
            },
          ],
        },
      ],
    },
  ],
}

export default Segments
