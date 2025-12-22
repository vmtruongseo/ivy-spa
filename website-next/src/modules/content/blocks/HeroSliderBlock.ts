import { Block } from 'payload';

export const HeroSliderBlock: Block = {
  slug: 'heroSlider',
  labels: {
    singular: 'Hero Slider',
    plural: 'Hero Sliders',
  },
  fields: [
    {
      name: 'source',
      type: 'select',
      label: 'Data Source',
      options: [
        { label: 'Use Global (Home Page Slider)', value: 'global' },
        { label: 'Custom Slides (Inline)', value: 'inline' },
      ],
      defaultValue: 'global',
      admin: {
        description: 'Choose to use the global home slider content or define custom slides for this block.',
      },
    },
    {
      name: 'slides',
      type: 'array',
      minRows: 1,
      admin: {
        condition: (_, siblingData) => siblingData?.source === 'inline',
        description: 'Define custom slides for this block instance.',
      },
      fields: [
        {
          name: 'type',
          type: 'select',
          options: [
            { label: 'Image', value: 'image' },
            { label: 'Video', value: 'video' },
          ],
          defaultValue: 'image',
          required: true,
        },
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          admin: {
            condition: (_, siblingData) => siblingData.type === 'image',
          },
        },
        {
          name: 'videoUrl',
          type: 'text',
          label: 'Video URL (MP4)',
          admin: {
            condition: (_, siblingData) => siblingData.type === 'video',
          },
        },
        {
          name: 'title',
          type: 'text',
          localized: true,
          required: true,
        },
        {
          name: 'highlightText',
          type: 'text',
          localized: true,
        },
        {
          name: 'description',
          type: 'textarea',
          localized: true,
        },
        {
          name: 'primaryAction',
          type: 'group',
          fields: [
            { name: 'label', type: 'text', localized: true },
            {
              name: 'type',
              type: 'select',
              options: [
                { label: 'Link', value: 'link' },
                { label: 'Booking Modal', value: 'booking' }
              ],
              defaultValue: 'booking'
            },
            {
              name: 'url',
              type: 'text',
              admin: {
                condition: (_, siblingData) => siblingData.type === 'link',
              }
            },
          ],
        },
        {
          name: 'secondaryAction',
          type: 'group',
          fields: [
            { name: 'label', type: 'text', localized: true },
            {
              name: 'type',
              type: 'select',
              options: [
                { label: 'Link', value: 'link' },
                { label: 'Booking Modal', value: 'booking' }
              ],
              defaultValue: 'link'
            },
            {
              name: 'url',
              type: 'text',
              admin: {
                condition: (_, siblingData) => siblingData.type === 'link',
              }
            },
          ],
        },
        {
          name: 'badges',
          type: 'array',
          label: 'Badges',
          fields: [
            { name: 'label', type: 'text', localized: true, required: true },
            {
              name: 'icon',
              type: 'select',
              options: [
                { label: 'Star', value: 'star' },
                { label: 'Shield', value: 'shield' },
                { label: 'Award', value: 'award' },
                { label: 'Users', value: 'users' },
                { label: 'Heart', value: 'heart' }
              ],
              defaultValue: 'star'
            },
            { name: 'gold', type: 'checkbox', label: 'Gold Style' }
          ]
        },
      ],
    },
  ],
};
