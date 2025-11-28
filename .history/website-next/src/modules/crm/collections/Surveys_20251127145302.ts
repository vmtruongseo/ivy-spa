import { CollectionConfig } from 'payload';
import { isAdmin, isStaff } from '@/lib/access';

const Surveys: CollectionConfig = {
  slug: 'surveys',
  labels: {
    singular: 'Survey',
    plural: 'Surveys',
  },
  admin: {
    useAsTitle: 'id',
    group: 'CRM',
  },
  access: {
    read: isStaff,
    create: () => true, // Allow public creation (e.g. via email link)
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'booking',
      type: 'relationship',
      relationTo: 'bookings',
      required: true,
    },
    {
      name: 'rating',
      type: 'number',
      required: true,
      min: 1,
      max: 5,
    },
    {
      name: 'comments',
      type: 'textarea',
    },
    {
      name: 'isInternalOnly',
      type: 'checkbox',
      defaultValue: true,
      label: 'Internal Feedback (Not for public display)',
    },
  ],
};

export default Surveys;
