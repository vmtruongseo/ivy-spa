import { CollectionConfig } from 'payload';
import { isAdmin, isStaff } from '@/lib/access';

const SocialFeeds: CollectionConfig = {
  slug: 'social-feeds',
  labels: {
    singular: 'Social Feed Item',
    plural: 'Social Feed',
  },
  admin: {
    group: 'Marketing',
    useAsTitle: 'content',
    defaultColumns: ['platform', 'postedAt', 'metrics'],
  },
  access: {
    read: () => true, // Public can read feeds
    create: isAdmin, // System only
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'platform',
      type: 'select',
      options: [
        { label: 'Facebook', value: 'facebook' },
        { label: 'Instagram', value: 'instagram' },
        { label: 'TikTok', value: 'tiktok' },
        { label: 'YouTube', value: 'youtube' },
      ],
      required: true,
    },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'published',
      options: [
        { label: 'Draft', value: 'draft' },
        { label: 'Scheduled', value: 'scheduled' },
        { label: 'Published', value: 'published' },
        { label: 'Failed', value: 'failed' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'scheduledAt',
      type: 'date',
      admin: {
        position: 'sidebar',
        condition: (_, siblingData) => siblingData?.status === 'scheduled',
      },
    },
    {
      name: 'postId',
      type: 'text',
      unique: true,
      admin: {
        description: 'External ID from the platform (e.g., FB Post ID)',
        readOnly: true, // Should be set by system upon publishing
      },
    },
    {
      name: 'content',
      type: 'textarea',
    },
    {
      name: 'media',
      type: 'array',
      fields: [
        { name: 'type', type: 'select', options: ['image', 'video'] },
        { name: 'url', type: 'text' },
        { name: 'thumbnail', type: 'text' },
      ],
    },
    {
      name: 'permalink',
      type: 'text',
    },
    {
      name: 'metrics',
      type: 'group',
      fields: [
        { name: 'likes', type: 'number' },
        { name: 'comments', type: 'number' },
        { name: 'shares', type: 'number' },
        { name: 'views', type: 'number' },
      ],
    },
    {
      name: 'postedAt',
      type: 'date',
      required: true,
    },
    {
      name: 'isVisible',
      type: 'checkbox',
      defaultValue: true,
      label: 'Show on Website',
    },
  ],
};

export default SocialFeeds;
