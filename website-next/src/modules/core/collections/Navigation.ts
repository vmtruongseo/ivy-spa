import { CollectionConfig } from 'payload'

export const Navigation: CollectionConfig = {
  slug: 'navigation',
  admin: {
    useAsTitle: 'title',
    group: 'Core',
    defaultColumns: ['title', 'location', 'updatedAt'],
  },
  access: {
    read: () => true, // Publicly readable for website rendering
    create: ({ req: { user } }) => {
      const roles = (user?.roles as string[]) || []
      return roles.includes('super-admin') || roles.includes('branch-manager')
    },
    update: ({ req: { user } }) => {
      const roles = (user?.roles as string[]) || []
      return roles.includes('super-admin') || roles.includes('branch-manager')
    },
    delete: ({ req: { user } }) => {
      const roles = (user?.roles as string[]) || []
      return roles.includes('super-admin')
    },
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      label: 'Menu Name',
    },
    {
      name: 'location',
      type: 'select',
      options: [
        { label: 'Main Header', value: 'header' },
        { label: 'Footer Column 1', value: 'footer-1' },
        { label: 'Footer Column 2', value: 'footer-2' },
        { label: 'Footer Column 3', value: 'footer-3' },
        { label: 'Mobile Sidebar', value: 'mobile' },
      ],
      required: true,
      unique: true,
      admin: {
        description: 'Where this menu will appear on the website',
      },
    },
    {
      name: 'items',
      type: 'array',
      label: 'Menu Items',
      fields: [
        {
          name: 'label',
          type: 'text',
          required: true,
          localized: true,
        },
        {
          name: 'type',
          type: 'select',
          defaultValue: 'link',
          options: [
            { label: 'Custom Link', value: 'link' },
            { label: 'Page Reference', value: 'reference' },
            { label: 'Sub-menu', value: 'sub-menu' },
            { label: 'Mega Menu', value: 'mega-menu' },
          ],
        },
        {
          name: 'url',
          type: 'text',
          label: 'URL',
          admin: {
            condition: (_, siblingData) => siblingData?.type === 'link',
          },
        },
        {
          name: 'reference',
          type: 'relationship',
          relationTo: ['services', 'posts', 'promotions', 'pages'],
          admin: {
            condition: (_, siblingData) => siblingData?.type === 'reference',
          },
        },
        {
          name: 'children',
          type: 'array',
          label: 'Sub-menu Items',
          admin: {
            condition: (_, siblingData) => siblingData?.type === 'sub-menu',
          },
          fields: [
            {
              name: 'label',
              type: 'text',
              required: true,
              localized: true,
            },
            {
              name: 'type',
              type: 'select',
              defaultValue: 'link',
              options: [
                { label: 'Custom Link', value: 'link' },
                { label: 'Page Reference', value: 'reference' },
              ],
            },
            {
              name: 'url',
              type: 'text',
              label: 'URL',
              admin: {
                condition: (_, siblingData) => siblingData?.type === 'link',
              },
            },
            {
              name: 'reference',
              type: 'relationship',
              relationTo: ['services', 'posts', 'promotions', 'pages'],
              admin: {
                condition: (_, siblingData) => siblingData?.type === 'reference',
              },
            },
          ],
        },
        {
          name: 'megaMenu',
          type: 'group',
          label: 'Mega Menu Configuration',
          admin: {
            condition: (_, siblingData) => siblingData?.type === 'mega-menu',
          },
          fields: [
            {
              name: 'columns',
              type: 'array',
              label: 'Columns',
              fields: [
                {
                  name: 'title',
                  type: 'text',
                  label: 'Column Title',
                  localized: true,
                },
                {
                  name: 'items',
                  type: 'array',
                  label: 'Column Items',
                  fields: [
                    {
                      name: 'label',
                      type: 'text',
                      required: true,
                      localized: true,
                    },
                    {
                      name: 'type',
                      type: 'select',
                      defaultValue: 'link',
                      options: [
                        { label: 'Custom Link', value: 'link' },
                        { label: 'Page Reference', value: 'reference' },
                      ],
                    },
                    {
                      name: 'url',
                      type: 'text',
                      label: 'URL',
                      admin: {
                        condition: (_, siblingData) => siblingData?.type === 'link',
                      },
                    },
                    {
                      name: 'reference',
                      type: 'relationship',
                      relationTo: ['services', 'posts', 'promotions', 'pages'],
                      admin: {
                        condition: (_, siblingData) => siblingData?.type === 'reference',
                      },
                    },
                  ],
                },
              ],
            },
            {
              name: 'featured',
              type: 'group',
              label: 'Featured Content',
              fields: [
                {
                  name: 'enabled',
                  type: 'checkbox',
                  label: 'Enable Featured Content',
                },
                {
                  name: 'title',
                  type: 'text',
                  label: 'Title',
                  localized: true,
                  admin: {
                    condition: (_, siblingData) => siblingData?.enabled,
                  },
                },
                {
                  name: 'image',
                  type: 'upload',
                  relationTo: 'media',
                  label: 'Image',
                  admin: {
                    condition: (_, siblingData) => siblingData?.enabled,
                  },
                },
                {
                  name: 'description',
                  type: 'textarea',
                  label: 'Description',
                  localized: true,
                  admin: {
                    condition: (_, siblingData) => siblingData?.enabled,
                  },
                },
                {
                  name: 'link',
                  type: 'text',
                  label: 'Link URL',
                  admin: {
                    condition: (_, siblingData) => siblingData?.enabled,
                  },
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}
