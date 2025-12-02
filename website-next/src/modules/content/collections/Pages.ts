import { CollectionConfig } from 'payload';
import { HeroBlock } from '../blocks/HeroBlock';
import { ContentBlock } from '../blocks/ContentBlock';
import { GalleryBlock } from '../blocks/GalleryBlock';
import { CTABlock } from '../blocks/CTABlock';
import { ServiceGridBlock } from '../blocks/ServiceGridBlock';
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
      name: 'layout',
      type: 'blocks',
      blocks: [
        HeroBlock,
        ContentBlock,
        GalleryBlock,
        CTABlock,
        ServiceGridBlock,
      ],
      localized: true,
    },
  ],
};
