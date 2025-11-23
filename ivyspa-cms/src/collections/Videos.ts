import { CollectionConfig } from 'payload/types';

const Videos: CollectionConfig = {
  slug: 'videos',
  admin: {
    useAsTitle: 'title',
    group: 'Content',
    defaultColumns: ['title', 'category', 'featured'],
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
      name: 'url',
      type: 'text',
      required: true,
      admin: {
        description: 'YouTube or Vimeo URL',
      },
    },
    {
      name: 'thumbnail',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'duration',
      type: 'text',
      admin: {
        description: 'e.g. 12:34',
      },
    },
    {
      name: 'category',
      type: 'select',
      options: [
        { label: 'Treatment', value: 'treatment' },
        { label: 'Education', value: 'education' },
        { label: 'Facility', value: 'facility' },
        { label: 'Testimonial', value: 'testimonial' },
      ],
    },
    {
      name: 'featured',
      type: 'checkbox',
      defaultValue: false,
    },
    {
      name: 'description',
      type: 'textarea',
      localized: true,
    },
  ],
};

export default Videos;
