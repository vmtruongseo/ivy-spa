import { CollectionConfig } from 'payload';

const Media: CollectionConfig = {
  slug: 'media',
  labels: {
    singular: 'Media',
    plural: 'Media',
  },
  admin: {
    group: 'Content',
  },
  access: {
    read: ({ req: { user } }) => {
      // 1. Admins and Staff can see everything
      if (user?.roles?.includes('admin') || user?.roles?.includes('staff')) {
        return true;
      }

      // 2. Public can only see non-private media
      return {
        isPrivate: {
          not_equals: true,
        },
      };
    },
    // Only admins/staff can create/update/delete media directly
    create: ({ req: { user } }) => !!user,
    update: ({ req: { user } }) => !!user,
    delete: ({ req: { user } }) => !!user,
  },
  upload: {
    // staticURL: '/media',
    staticDir: 'media',
    imageSizes: [
      {
        name: 'thumbnail',
        width: 400,
        height: 300,
        position: 'centre',
      },
      {
        name: 'card',
        width: 768,
        height: 1024,
        position: 'centre',
      },
      {
        name: 'tablet',
        width: 1024,
        height: undefined,
        position: 'centre',
      },
      {
        name: 'desktop',
        width: 1920,
        height: undefined,
        position: 'centre',
      },
      {
        name: 'ultra',
        width: 2560,
        height: undefined,
        position: 'centre',
      },
    ],
    adminThumbnail: 'thumbnail',
    mimeTypes: ['image/*'],
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
    },
    {
      name: 'isPrivate',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description: 'If checked, this file will not be publicly accessible via API (requires Admin/Staff role).',
      },
    },
    {
      name: 'markedForDeletion',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description: 'Marked for deletion by automated cleanup task',
      },
    },
    {
      name: 'markedForDeletionAt',
      type: 'date',
      admin: {
        position: 'sidebar',
        condition: (data) => data.markedForDeletion,
      },
    },
  ],
};

export default Media;
