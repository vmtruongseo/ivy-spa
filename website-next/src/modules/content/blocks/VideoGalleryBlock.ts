import { Block } from 'payload';

export const VideoGalleryBlock: Block = {
  slug: 'videoGallery',
  labels: {
    singular: 'Video Gallery Section',
    plural: 'Video Gallery Sections',
  },
  fields: [
    {
      name: 'heading',
      type: 'text',
      localized: true,
      defaultValue: 'Video Library',
    },
    {
      name: 'videos',
      type: 'relationship',
      relationTo: 'videos',
      hasMany: true,
    },
  ],
};
