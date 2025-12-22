import { GlobalConfig } from 'payload';

export const HomePage: GlobalConfig = {
  slug: 'home-page',
  label: 'Home Page Content',
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      label: 'Page Title',
      localized: true,
      admin: {
        description: 'The title of the page (used for SEO and browser tab)',
      },
    },
    {
      name: 'heroSlides',
      type: 'array',
      label: 'Hero Slider',
      fields: [
        {
          name: 'type',
          type: 'select',
          options: [
            { label: 'Image', value: 'image' },
            { label: 'Video', value: 'video' },
          ],
          defaultValue: 'image',
        },
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          localized: true,
          admin: {
            condition: (_, siblingData) => siblingData?.type === 'image',
          },
        },
        {
          name: 'imageUrl',
          type: 'text',
          label: 'External Image URL (Optional)',
          localized: true,
          admin: {
            condition: (_, siblingData) => siblingData?.type === 'image',
          },
        },
        {
          name: 'video',
          type: 'upload',
          relationTo: 'media',
          localized: true,
          admin: {
            condition: (_, siblingData) => siblingData?.type === 'video',
          },
        },
        {
          name: 'videoUrl',
          type: 'text',
          label: 'Video URL (Local or External)',
          localized: true,
          admin: {
            condition: (_, siblingData) => siblingData?.type === 'video',
          },
        },
        {
          name: 'title',
          type: 'text',
          localized: true,
        },
        {
          name: 'highlightText',
          type: 'text',
          label: 'Highlight Text (Colored)',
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
            {
              name: 'label',
              type: 'text',
              localized: true,
            },
            {
              name: 'type',
              type: 'select',
              options: [
                { label: 'Link', value: 'link' },
                { label: 'Booking Action', value: 'booking' },
              ],
              defaultValue: 'booking',
            },
            {
              name: 'url',
              type: 'text',
              localized: true,
              admin: {
                condition: (_, siblingData) => siblingData?.type === 'link',
              },
            },
          ],
        },
        {
          name: 'secondaryAction',
          type: 'group',
          fields: [
            {
              name: 'label',
              type: 'text',
              localized: true,
            },
            {
              name: 'type',
              type: 'select',
              options: [
                { label: 'Link', value: 'link' },
                { label: 'Booking Action', value: 'booking' },
              ],
              defaultValue: 'link',
            },
            {
              name: 'url',
              type: 'text',
              localized: true,
              admin: {
                condition: (_, siblingData) => siblingData?.type === 'link',
              },
            },
          ],
        },
      ],
    },
    {
      name: 'aboutSection',
      type: 'group',
      label: 'About Section',
      fields: [
        {
          name: 'badge',
          type: 'text',
          label: 'Badge Text (e.g. Về Chúng Tôi)',
          localized: true,
        },
        {
          name: 'title',
          type: 'text',
          localized: true,
        },
        {
          name: 'subtitle',
          type: 'text',
          localized: true,
        },
        {
          name: 'description1',
          type: 'textarea',
          localized: true,
        },
        {
          name: 'description2',
          type: 'textarea',
          localized: true,
        },
        {
          name: 'stats',
          type: 'array',
          fields: [
            {
              name: 'value',
              type: 'text',
              label: 'Value (e.g. 8+)',
            },
            {
              name: 'label',
              type: 'text',
              localized: true,
            },
          ],
        },
      ],
    },
    {
      name: 'coreValues',
      type: 'array',
      label: 'Core Values',
      fields: [
        {
          name: 'icon',
          type: 'select',
          options: [
            { label: 'Shield Check (Safety)', value: 'ShieldCheck' },
            { label: 'Users (Team)', value: 'Users' },
            { label: 'Microscope (Technology)', value: 'Microscope' },
          ],
        },
        {
          name: 'title',
          type: 'text',
          localized: true,
        },
        {
          name: 'description',
          type: 'textarea',
          localized: true,
        },
        {
          name: 'features',
          type: 'array',
          fields: [
            {
              name: 'text',
              type: 'text',
              localized: true,
            },
          ],
        },
        {
          name: 'isPrimary',
          type: 'checkbox',
          label: 'Is Primary (Highlighted)',
        },
        {
          name: 'badge',
          type: 'text',
          admin: {
            condition: (_, siblingData) => siblingData?.isPrimary,
          },
          localized: true,
        },
      ],
    },
    {
      name: 'faqs',
      type: 'relationship',
      relationTo: 'faqs',
      hasMany: true,
      label: 'Selected FAQs',
    },
    {
      name: 'socialProof',
      type: 'array',
      label: 'Social Proof Stats',
      fields: [
        {
          name: 'value',
          type: 'text',
          label: 'Value (e.g. 4.9, 10,000+)',
        },
        {
          name: 'label',
          type: 'text',
          label: 'Label',
          localized: true,
        },
        {
          name: 'sublabel',
          type: 'text',
          label: 'Sub Label',
          localized: true,
        },
        {
          name: 'icon',
          type: 'select',
          options: [
            { label: 'Star', value: 'Star' },
            { label: 'Users', value: 'Users' },
            { label: 'BadgeCheck', value: 'BadgeCheck' },
          ],
          defaultValue: 'Star',
        },
      ],
    },
    {
      name: 'facilityGallery',
      type: 'array',
      label: 'Spa Facilities Gallery',
      fields: [
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          required: true,
        },
        {
          name: 'title',
          type: 'text',
          localized: true,
          label: 'Title (e.g. Reception Area)',
        },
      ],
    },
  ],
};
