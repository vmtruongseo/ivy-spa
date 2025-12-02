import { CollectionConfig } from 'payload'

const Partners: CollectionConfig = {
  slug: 'partners',
  admin: {
    useAsTitle: 'name',
    group: 'Content',
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      label: {
        en: 'Partner Name',
        vi: 'Tên đối tác',
      },
    },
    {
      name: 'logo',
      type: 'upload',
      relationTo: 'media',
      required: true,
      label: {
        en: 'Logo',
        vi: 'Logo',
      },
    },
    {
      name: 'website',
      type: 'text',
      label: {
        en: 'Website URL',
        vi: 'Website',
      },
    },
    {
      name: 'description',
      type: 'textarea',
      label: {
        en: 'Description',
        vi: 'Mô tả',
      },
    },
    {
      name: 'order',
      type: 'number',
      defaultValue: 0,
      admin: {
        description: 'Order for sorting (lower numbers first)',
      },
    },
  ],
}

export default Partners
