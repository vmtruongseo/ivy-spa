import { CollectionConfig } from 'payload';
import { contentBlocks } from '../blocks/registry';
import { triggerAISync } from '@/src/modules/support/hooks/triggerAISync';

export const Pages: CollectionConfig = {
  slug: 'pages',
  labels: {
    singular: 'Page',
    plural: 'Pages',
  },
  admin: {
    useAsTitle: 'title',
    group: 'Content',
    defaultColumns: ['title', 'slug', 'updatedAt'],
  },
  access: {
    read: () => true,
  },
  hooks: {
    afterChange: [triggerAISync],
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      localized: true,
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
    },
    {
      name: 'blockSelector',
      type: 'ui',
      admin: {
        components: {
          Field: '@/modules/content/components/SmartBlockSelector#SmartBlockSelector', // updated to use alias
        },
      },
    },
    {
      name: 'layout',
      type: 'blocks',
      blocks: contentBlocks,
      localized: true,
    },
  ],
};
