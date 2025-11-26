import { CollectionConfig } from 'payload';
import { canReadUsers, isAdmin, isSelfOrAdmin } from '@/lib/access';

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
      name: 'roles',
      type: 'select',
      hasMany: true,
      defaultValue: ['customer'],
      options: [
        {
          label: 'Super Admin',
          value: 'super-admin',
        },
        {
          label: 'Branch Manager',
          value: 'branch-manager',
        },
        {
          label: 'Admin',
          value: 'admin',
        },
        {
          label: 'Manager', // Deprecated, keep for backward compatibility
          value: 'manager',
        },
        {
          label: 'Receptionist',
          value: 'receptionist',
        },
        {
          label: 'Doctor',
          value: 'doctor',
        },
        {
          label: 'Nurse',
          value: 'nurse',
        },
        {
          label: 'Therapist (Staff)',
          value: 'staff',
        },
        {
          label: 'Customer',
          value: 'customer',
        },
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
  ],
};

export default Users;
