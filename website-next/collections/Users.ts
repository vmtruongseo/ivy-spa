import { CollectionConfig } from 'payload';
import { canReadUsers, isAdmin, isSelfOrAdmin } from '@/lib/access';
import { syncCustomerFromUser } from '@/modules/core/hooks/syncCustomerFromUser';

const Users: CollectionConfig = {
  slug: 'users',
  auth: true,
  labels: {
    singular: 'User',
    plural: 'Users',
  },
  admin: {
    useAsTitle: 'email',
    group: 'System',
  },
  access: {
    read: canReadUsers,
    create: () => true, // Public registration allowed
    update: isSelfOrAdmin, // Only update self or admin can update anyone. (Refine later for Managers)
    delete: isAdmin,
  },
  hooks: {
    afterChange: [syncCustomerFromUser],
  },
  indexes: [
    {
      fields: ['roles'],
    },
  ],
  fields: [
    {
      name: 'name',
      type: 'text',
    },
    {
      name: 'phone',
      type: 'text',
    },
    {
      name: 'dob',
      type: 'date',
      label: 'Date of Birth',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'avatar',
      type: 'upload',
      relationTo: 'media',
      admin: {
        position: 'sidebar',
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
      name: 'preferences',
      type: 'group',
      label: 'User Preferences',
      fields: [
        {
          name: 'dateFormat',
          type: 'select',
          options: [
            { label: 'Normal (YYYY-MM-DD)', value: 'normal' },
            { label: 'Human Friendly (e.g. 5 mins ago)', value: 'human' },
          ],
          defaultValue: 'human',
        },
        {
          name: 'language',
          type: 'select',
          options: [
            { label: 'English', value: 'en' },
            { label: 'Vietnamese', value: 'vi' },
          ],
          defaultValue: 'en',
        },
        {
          name: 'communicationChannel',
          type: 'select',
          label: 'Preferred Communication Channel',
          options: [
            { label: 'Email', value: 'email' },
            { label: 'SMS', value: 'sms' },
            { label: 'Zalo', value: 'zalo' },
            { label: 'Push Notification', value: 'push' },
          ],
        },
      ],
    },
    {
      name: 'communicationStats',
      type: 'group',
      admin: {
        readOnly: true,
        description: 'System tracked engagement stats',
      },
      fields: [
        { name: 'lastEmailOpen', type: 'date' },
        { name: 'lastPushClick', type: 'date' },
        { name: 'emailOpenRate', type: 'number' },
        { name: 'pushClickRate', type: 'number' },
      ],
    },
    {
      name: 'location',
      type: 'relationship',
      relationTo: 'locations',
      hasMany: false,
      admin: {
        position: 'sidebar',
        description: 'Assigned location for this user',
      },
    },
    {
      name: 'jobTitle',
      type: 'text',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'salaryBase',
      type: 'number',
      admin: {
        description: 'Base monthly salary',
        condition: (data) => ['staff', 'receptionist', 'branch-manager'].some(r => data.roles?.includes(r)),
      },
    },
    {
      name: 'commissionRate',
      type: 'number',
      min: 0,
      max: 100,
      admin: {
        description: 'Commission rate (%)',
        condition: (data) => ['staff', 'branch-manager'].some(r => data.roles?.includes(r)),
      },
    },
    {
      name: 'staffGrade',
      type: 'select',
      options: [
        { label: 'Junior', value: 'junior' },
        { label: 'Senior', value: 'senior' },
        { label: 'Master', value: 'master' },
        { label: 'Expert', value: 'expert' },
      ],
      admin: {
        description: 'Staff seniority level (affects pricing/commission)',
        condition: (data) => ['staff', 'doctor', 'nurse'].some(r => data.roles?.includes(r)),
      },
    },
    {
      name: 'certifications',
      type: 'array',
      label: 'Certifications & Licenses',
      admin: {
        condition: (data) => ['staff', 'doctor', 'nurse'].some(r => data.roles?.includes(r)),
      },
      fields: [
        {
          name: 'name',
          type: 'text',
          required: true,
          label: 'Certification Name',
        },
        {
          name: 'issuingBody',
          type: 'text',
          label: 'Issuing Organization',
        },
        {
          name: 'issueDate',
          type: 'date',
          label: 'Issue Date',
        },
        {
          name: 'expiryDate',
          type: 'date',
          label: 'Expiry Date',
        },
        {
          name: 'document',
          type: 'upload',
          relationTo: 'media',
          label: 'Scan/Photo',
        },
      ],
    },
    {
      name: 'provider',
      type: 'text',
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'providerId',
      type: 'text',
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'lastBirthdayWishSent',
      type: 'date',
      admin: {
        readOnly: true,
        position: 'sidebar',
      },
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      admin: {
        position: 'sidebar',
      },
    },
  ],
};

export default Users;
