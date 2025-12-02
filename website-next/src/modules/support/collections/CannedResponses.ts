import { CollectionConfig } from 'payload';

const CannedResponses: CollectionConfig = {
  slug: 'canned-responses',
  admin: {
    group: 'Support Center',
    useAsTitle: 'shortcut',
  },
  fields: [
    { name: 'shortcut', type: 'text', unique: true }, // e.g., "/price"
    { name: 'content', type: 'textarea' },
    { name: 'category', type: 'select', options: ['greeting', 'closing', 'pricing'] }
  ]
};

export default CannedResponses;
