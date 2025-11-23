import { CollectionConfig } from 'payload';

const Services: CollectionConfig = {
  slug: 'services',
  labels: {
    singular: 'Service',
    plural: 'Services',
  },
  admin: {
    useAsTitle: 'name',
    group: 'Content',
    defaultColumns: ['name', 'category', 'price', 'image'],
    preview: (doc) => {
      return `${process.env.NEXT_PUBLIC_SERVER_URL}/services/${doc.slug}`
    },
  },
  access: { read: () => true }, // Public read
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      localized: true, // Enable i18n
    },
    {
      name: 'price',
      type: 'number',
      required: true,
    },
    {
      name: 'category',
      type: 'relationship',
      relationTo: 'categories',
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'imageUrl',
      type: 'text', // For migration purposes
    },
    {
      name: 'description',
      type: 'richText',
      localized: true,
    },
    {
      name: 'duration',
      type: 'number', // Changed to number to match JSON
    },
    {
      name: 'isFree',
      type: 'checkbox',
    },
    {
      name: 'isFirstTimeOnly',
      type: 'checkbox',
    },
    {
      name: 'highlights',
      type: 'array',
      fields: [
        {
          name: 'icon',
          type: 'text',
        },
        {
          name: 'text',
          type: 'text',
          localized: true,
        },
      ],
    },
    {
      name: 'benefits',
      type: 'array',
      fields: [
        {
          name: 'icon',
          type: 'text',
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
      ],
    },
    {
      name: 'slug',
      type: 'text',
      admin: {
        position: 'sidebar',
      },
      hooks: {
        beforeValidate: [
          ({ value, data }) => {
            if (!value && data?.name) {
              // Simple slug generation fallback
              return (data.name as string)
                .toLowerCase()
                .replace(/ /g, '-')
                .replace(/[^\w-]+/g, '');
            }
            return value;
          },
        ],
      },
    },
    {
      name: 'isPopular',
      type: 'checkbox',
      label: 'Popular Service (Best Seller)',
      defaultValue: false,
      admin: {
        position: 'sidebar',
      },
    },
  ],
};
export default Services;
