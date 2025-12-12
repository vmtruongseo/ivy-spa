import { Block } from 'payload';

export const SearchBlock: Block = {
  slug: 'search',
  labels: {
    singular: 'Search Section',
    plural: 'Search Sections',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      localized: true,
      label: 'Title',
    },
    {
      name: 'placeholder',
      type: 'text',
      localized: true,
      defaultValue: 'Search...',
    },
    {
      name: 'targetCollection',
      type: 'select',
      required: true,
      options: [
        { label: 'All', value: 'all' },
        { label: 'Services', value: 'services' },
        { label: 'Products', value: 'products' },
        { label: 'Posts', value: 'posts' },
      ],
      defaultValue: 'all',
    },
    {
      name: 'showResults',
      type: 'checkbox',
      label: 'Show results immediately',
      defaultValue: true,
    },
  ],
};
