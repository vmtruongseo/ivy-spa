import { Block } from 'payload';

export const ContentBlock: Block = {
  slug: 'content',
  labels: {
    singular: 'Content Section',
    plural: 'Content Sections',
  },
  fields: [
    {
      name: 'content',
      type: 'richText',
      localized: true,
      required: true,
    },
  ],
};
