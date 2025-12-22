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
      name: 'featuredImage',
      type: 'upload',
      relationTo: 'media',
      required: false,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'settings',
      type: 'group',
      admin: {
        position: 'sidebar',
      },
      fields: [
        {
          name: 'hideHeader',
          type: 'checkbox',
          label: 'Hide Header',
          defaultValue: false,
        },
        {
          name: 'hideFooter',
          type: 'checkbox',
          label: 'Hide Footer',
          defaultValue: false,
        },
        {
          name: 'fullWidth',
          type: 'checkbox',
          label: 'Full Width Layout',
          defaultValue: false,
        },
        {
          name: 'showBreadcrumbs',
          type: 'checkbox',
          label: 'Show Breadcrumbs',
          defaultValue: true,
        },
      ],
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
