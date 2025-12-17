import { CollectionConfig } from 'payload';
import { isAdmin, isStaff } from '@/lib/access';

const ReputationLogs: CollectionConfig = {
  slug: 'reputation-logs',
  labels: {
    singular: 'Reputation Log',
    plural: 'Reputation Logs',
  },
  admin: {
    group: 'Marketing',
    useAsTitle: 'content',
    defaultColumns: ['source', 'type', 'sentiment', 'status', 'createdAt'],
  },
  access: {
    read: isStaff,
    create: isStaff, // Usually created by system/webhooks, but staff might manually add
    update: isStaff,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'source',
      type: 'select',
      options: [
        { label: 'Google Business', value: 'google' },
        { label: 'Facebook', value: 'facebook' },
        { label: 'TikTok', value: 'tiktok' },
        { label: 'CSAT Survey', value: 'csat' },
      ],
      required: true,
    },
    {
      name: 'type',
      type: 'select',
      options: [
        { label: 'Review', value: 'review' },
        { label: 'Mention', value: 'mention' },
        { label: 'Hashtag', value: 'hashtag' },
      ],
      required: true,
    },
    {
      name: 'content',
      type: 'textarea',
      required: true,
    },
    {
      name: 'sentiment',
      type: 'select',
      options: [
        { label: 'Positive', value: 'positive' },
        { label: 'Neutral', value: 'neutral' },
        { label: 'Negative', value: 'negative' },
      ],
    },
    {
      name: 'score',
      type: 'number',
      min: 1,
      max: 5,
      admin: {
        description: 'Star rating (1-5) for reviews',
      },
    },
    {
      name: 'author',
      type: 'group',
      fields: [
        { name: 'name', type: 'text' },
        { name: 'profileUrl', type: 'text' },
        { name: 'avatarUrl', type: 'text' },
      ],
    },
    {
      name: 'status',
      type: 'select',
      options: [
        { label: 'New', value: 'new' },
        { label: 'Replied', value: 'replied' },
        { label: 'Ignored', value: 'ignored' },
      ],
      defaultValue: 'new',
    },
    {
      name: 'originalUrl',
      type: 'text',
      label: 'Original Post/Review URL',
    },
    {
      name: 'reply',
      type: 'textarea',
      label: 'Our Reply',
    },
  ],
};

export default ReputationLogs;
