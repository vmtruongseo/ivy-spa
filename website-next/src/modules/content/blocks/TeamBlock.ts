import { Block } from 'payload';

export const TeamBlock: Block = {
  slug: 'team',
  labels: {
    singular: 'Team Section',
    plural: 'Team Sections',
  },
  fields: [
    {
      name: 'groups',
      type: 'array',
      label: 'Team Groups',
      fields: [
        {
          name: 'title',
          type: 'text',
          label: 'Group Title (e.g. Board of Directors)',
        },
        {
          name: 'members',
          type: 'relationship',
          relationTo: 'staff',
          hasMany: true,
        },
        {
          name: 'layout',
          type: 'select',
          defaultValue: '4',
          options: [
            { label: 'Full Width (1 Column)', value: '1' },
            { label: '2 Columns', value: '2' },
            { label: '3 Columns', value: '3' },
            { label: '4 Columns', value: '4' },
          ],
        },
      ],
    },
  ],
};
