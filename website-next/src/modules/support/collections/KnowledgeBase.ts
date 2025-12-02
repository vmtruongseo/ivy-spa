import { CollectionConfig } from 'payload';
import { isAdmin } from '@/lib/access';

const KnowledgeBase: CollectionConfig = {
  slug: 'knowledge-base',
  admin: {
    group: 'AI Chatbot',
    useAsTitle: 'question',
  },
  access: {
    read: () => true,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'question',
      type: 'text',
      required: true,
      label: 'Question / Topic',
    },
    {
      name: 'answer',
      type: 'textarea',
      required: true,
      label: 'Answer / Content',
    },
    {
      name: 'category',
      type: 'select',
      options: [
        { label: 'Service Info', value: 'service' },
        { label: 'Pricing', value: 'pricing' },
        { label: 'Booking Policy', value: 'policy' },
        { label: 'General', value: 'general' },
      ],
      defaultValue: 'general',
    },
    {
      name: 'keywords',
      type: 'text',
      label: 'Keywords (comma separated)',
    },
    {
      name: 'isActive',
      type: 'checkbox',
      defaultValue: true,
    }
  ],
};

export default KnowledgeBase;
