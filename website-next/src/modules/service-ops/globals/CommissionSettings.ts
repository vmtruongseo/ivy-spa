import { GlobalConfig } from 'payload';
import { isAdmin, isBranchManager } from '@/lib/access';

export const CommissionSettings: GlobalConfig = {
  slug: 'commission-settings',
  label: 'Commission Settings',
  access: {
    read: () => true,
    update: async (args) => (await isAdmin(args)) || (await isBranchManager(args)),
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'defaultServiceRate',
          type: 'number',
          label: 'Default Service Commission (%)',
          defaultValue: 5,
          min: 0,
          max: 100,
          required: true,
          admin: {
            width: '50%',
          },
        },
        {
          name: 'defaultProductRate',
          type: 'number',
          label: 'Default Product Commission (%)',
          defaultValue: 10,
          min: 0,
          max: 100,
          required: true,
          admin: {
            width: '50%',
          },
        },
      ],
    },
    {
      name: 'gradeRates',
      type: 'array',
      label: 'Grade-Based Rates',
      fields: [
        {
          name: 'grade',
          type: 'select',
          options: [
            { label: 'Junior', value: 'junior' },
            { label: 'Senior', value: 'senior' },
            { label: 'Master', value: 'master' },
            { label: 'Director', value: 'director' },
          ],
          required: true,
        },
        {
          type: 'row',
          fields: [
            {
              name: 'serviceRate',
              type: 'number',
              label: 'Service Rate (%)',
              min: 0,
              max: 100,
              required: true,
            },
            {
              name: 'productRate',
              type: 'number',
              label: 'Product Rate (%)',
              min: 0,
              max: 100,
              required: true,
            },
          ],
        },
      ],
    },
    {
      name: 'calculation',
      type: 'group',
      label: 'Calculation Rules',
      fields: [
        {
          name: 'deductTax',
          type: 'checkbox',
          label: 'Deduct Tax Before Commission',
          defaultValue: true,
          admin: {
            description: 'If checked, commission is calculated on Net Revenue (Price - Tax).',
          },
        },
      ],
    },
    {
      name: 'exclusions',
      type: 'group',
      label: 'Exclusions',
      fields: [
        {
          name: 'excludedRoles',
          type: 'select',
          hasMany: true,
          label: 'Exclude Roles from Commission',
          options: [
            { label: 'Receptionist', value: 'receptionist' },
            { label: 'Trainee', value: 'trainee' },
            { label: 'Cleaner', value: 'cleaner' },
          ],
        },
        {
          name: 'excludedCategories',
          type: 'relationship',
          relationTo: 'categories',
          hasMany: true,
          label: 'Exclude Service Categories',
        },
      ],
    },
  ],
};
