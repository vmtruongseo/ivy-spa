import { Block } from 'payload';

export const TimelineBlock: Block = {
  slug: 'timeline',
  labels: {
    singular: 'Timeline Section',
    plural: 'Timeline Sections',
  },
  fields: [
    {
      name: 'items',
      type: 'array',
      fields: [
        { name: 'year', type: 'text', required: true },
        { name: 'title', type: 'text', localized: true, required: true },
        { name: 'description', type: 'textarea', localized: true },
        { 
            name: 'icon', 
            type: 'select', 
            options: [
                { label: 'Store', value: 'store' },
                { label: 'TrendingUp', value: 'trendingUp' },
                { label: 'Trophy', value: 'trophy' },
                { label: 'Zap', value: 'zap' }
            ],
            defaultValue: 'store'
        },
        {
            name: 'highlights',
            type: 'array',
            fields: [
                { name: 'text', type: 'text', localized: true }
            ]
        }
      ]
    }
  ],
};
