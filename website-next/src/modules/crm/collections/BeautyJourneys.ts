import { CollectionConfig } from 'payload';
import { isAdmin, canReadBeautyJourneys } from '@/lib/access';

const BeautyJourneys: CollectionConfig = {
  slug: 'beauty-journeys',
  labels: {
    singular: 'Beauty Journey',
    plural: 'Beauty Journeys',
  },
  admin: {
    useAsTitle: 'title',
    group: 'CRM', // Moved to CRM group
    defaultColumns: ['title', 'customerName', 'isPublic', 'service'],
  },
  access: {
    read: canReadBeautyJourneys,
    create: ({ req: { user } }) => {
      if (!user) return false;
      const roles = (user.roles as string[]) || [];
      return roles.some(r => ['super-admin', 'admin', 'branch-manager', 'staff', 'doctor', 'nurse', 'receptionist'].includes(r));
    },
    update: ({ req: { user } }) => {
      if (!user) return false;
      const roles = (user.roles as string[]) || [];
      return roles.some(r => ['super-admin', 'admin', 'branch-manager', 'staff', 'doctor', 'nurse', 'receptionist'].includes(r));
    },
    delete: isAdmin,
  },
  fields: [
    {
      name: 'isPublic',
      type: 'checkbox',
      label: 'Public for Marketing',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description: 'Check this ONLY if customer has signed the Media Consent Form.',
      },
    },
    {
      name: 'consentForm',
      type: 'relationship',
      relationTo: 'consent-forms', // Assuming this collection exists or will exist
      admin: {
        position: 'sidebar',
        condition: (data) => Boolean(data?.isPublic),
      },
    },
    {
      name: 'title',
      type: 'text',
      required: true,
      localized: true,
    },
    {
      name: 'slug',
      type: 'text',
      admin: {
        position: 'sidebar',
      },
      hooks: {
        beforeValidate: [
          ({ value, data }) => {
            if (!value && data?.title) {
              // Simple slugify fallback if not provided
              // Note: In a real app, use a proper slugify library that handles Vietnamese
              return (typeof data.title === 'string' ? data.title : data.title.vi || 'journey')
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/(^-|-$)+/g, '');
            }
            return value;
          },
        ],
      },
    },
    {
      name: 'customer',
      type: 'relationship',
      relationTo: 'customers', // Link to real customer
      required: false,
    },
    {
      name: 'customerName', // Fallback/Display name
      type: 'text',
      required: true,
    },
    {
      name: 'customerAvatar',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'summary',
      type: 'textarea',
      localized: true,
    },
    {
      name: 'beforeImage',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'afterImage',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'duration',
      type: 'text', // e.g. "6 months"
    },
    {
      name: 'totalTreatments',
      type: 'number',
    },
    {
      name: 'keyResults',
      type: 'array',
      fields: [
        {
          name: 'result',
          type: 'text',
          localized: true,
        },
      ],
    },
    {
      name: 'service',
      type: 'relationship',
      relationTo: 'services',
      hasMany: true,
    },
    {
      name: 'expert',
      type: 'relationship',
      relationTo: 'staff',
    },
    {
      name: 'steps',
      type: 'array',
      fields: [
        {
          name: 'date',
          type: 'date',
          required: true,
        },
        {
          name: 'title',
          type: 'text',
          localized: true,
        },
        {
          name: 'description',
          type: 'textarea',
          localized: true,
        },
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
        },
      ],
    },
    {
      name: 'featured',
      type: 'checkbox',
      defaultValue: false,
    },
  ],
};

export default BeautyJourneys;
