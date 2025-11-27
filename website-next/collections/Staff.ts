import { CollectionConfig } from 'payload';
import { isAdmin, isBranchManager } from '@/lib/access';

const Staff: CollectionConfig = {
  slug: 'staff',
  labels: {
    singular: 'Staff',
    plural: 'Staff',
  },
  admin: {
    useAsTitle: 'name',
    group: 'Operations',
    defaultColumns: ['name', 'roles', 'email'],
  },
  access: {
    read: () => true,
    create: (args) => isAdmin(args) || isBranchManager(args),
    update: (args) => isAdmin(args) || isBranchManager(args),
    delete: isAdmin,
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      localized: true,
    },
    {
      name: 'title',
      type: 'text',
      localized: true,
      admin: {
        description: 'Public job title (e.g. Founder & CEO, Senior Therapist)',
      },
    },
    {
      name: 'roles',
      type: 'relationship',
      relationTo: 'roles',
      hasMany: true,
      required: true,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'bio',
      type: 'richText',
      localized: true,
    },
    {
      name: 'experience',
      type: 'text',
      localized: true,
    },
    {
      name: 'education',
      type: 'text',
      localized: true,
    },
    {
      name: 'languages',
      type: 'array',
      fields: [
        {
          name: 'language',
          type: 'text',
          localized: true,
        },
      ],
    },
    {
      name: 'certifications',
      type: 'array',
      fields: [
        {
          name: 'certification',
          type: 'text',
          localized: true,
        },
      ],
    },
    {
      name: 'achievements',
      type: 'array',
      fields: [
        {
          name: 'achievement',
          type: 'text',
          localized: true,
        },
      ],
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'imageUrl',
      type: 'text',
    },
    {
      name: 'specialties',
      type: 'array',
      fields: [
        {
          name: 'specialty',
          type: 'text',
          localized: true,
        },
      ],
    },
    {
      name: 'allowedCategories',
      type: 'relationship',
      relationTo: 'categories',
      hasMany: true,
      label: 'Allowed Categories',
      admin: {
        description: 'Categories this staff member is qualified to perform',
      },
    },
    {
      name: 'allowedServices',
      type: 'relationship',
      relationTo: 'services',
      hasMany: true,
      label: 'Allowed Services',
      admin: {
        description: 'Specific services this staff member is qualified to perform',
      },
    },
    {
      name: 'location',
      type: 'relationship',
      relationTo: 'locations',
      hasMany: false,
      admin: {
        position: 'sidebar',
        description: 'Primary location where this staff member works',
      },
    },
    {
      name: 'email',
      type: 'email',
    },
    {
      name: 'socialLinks',
      type: 'group',
      fields: [
        { name: 'instagram', type: 'text' },
        { name: 'facebook', type: 'text' },
        { name: 'linkedin', type: 'text' },
      ],
    },
    {
      name: 'order',
      type: 'number',
      admin: {
        description: 'Order of appearance on the Team page',
      },
    },
  ],
};

export default Staff;
