import { Block } from 'payload';

export const TeamBlock: Block = {
  slug: 'team',
  labels: {
    singular: 'Team Section',
    plural: 'Team Sections',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      localized: true,
      defaultValue: 'Meet Our Experts',
    },
    {
      name: 'subtitle',
      type: 'text',
      localized: true,
      defaultValue: 'Professional & Dedicated',
    },
    {
      name: 'description',
      type: 'textarea',
      localized: true,
    },
    {
      name: 'mode',
      type: 'select',
      defaultValue: 'manual',
      options: [
        { label: 'Manual Selection', value: 'manual' },
        { label: 'By Group', value: 'group' },
      ],
    },
    {
      name: 'group',
      type: 'select',
      options: [
        { label: 'Founder', value: 'founder' },
        { label: 'Board of Directors (BOD)', value: 'bod' },
        { label: 'Staff', value: 'staff' },
      ],
      admin: {
        condition: (_, siblingData) => siblingData.mode === 'group',
      },
    },
    {
      name: 'members',
      type: 'relationship',
      relationTo: 'staff',
      hasMany: true,
      admin: {
        condition: (_, siblingData) => siblingData.mode === 'manual',
      },
    },
    {
      name: 'layout',
      type: 'select',
      defaultValue: '4-col',
      options: [
        { label: 'Full Width (1 Column)', value: '1-col' },
        { label: '2 Columns', value: '2-col' },
        { label: '3 Columns', value: '3-col' },
        { label: '4 Columns', value: '4-col' },
      ],
    },
  ],
};
