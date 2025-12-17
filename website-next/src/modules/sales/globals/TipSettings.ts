import { GlobalConfig } from 'payload';
import { isAdmin, isBranchManager } from '@/lib/access';

export const TipSettings: GlobalConfig = {
  slug: 'tip-settings',
  label: 'Tip Settings',
  access: {
    read: () => true,
    update: async (args) => (await isAdmin(args)) || (await isBranchManager(args)),
  },
  fields: [
    {
      name: 'calculation',
      type: 'group',
      label: 'Calculation Rules',
      fields: [
        {
          name: 'basis',
          type: 'select',
          label: 'Calculate Tip Based On',
          defaultValue: 'subtotal',
          options: [
            { label: 'Subtotal (Before Tax)', value: 'subtotal' },
            { label: 'Total (After Tax)', value: 'total' },
          ],
          admin: {
            description: 'Determines if suggested tip percentages are calculated on the pre-tax or post-tax amount.',
          },
        },
      ],
    },
    {
      name: 'eligibility',
      type: 'group',
      label: 'Eligibility Rules',
      fields: [
        {
          name: 'allowedRoles',
          type: 'select',
          hasMany: true,
          label: 'Roles Eligible for Tips',
          options: [
            { label: 'Therapist', value: 'therapist' },
            { label: 'Senior Therapist', value: 'senior_therapist' },
            { label: 'Doctor', value: 'doctor' },
            { label: 'Nurse', value: 'nurse' },
          ],
          defaultValue: ['therapist', 'senior_therapist'],
        },
      ],
    },
    {
      name: 'distribution',
      type: 'group',
      label: 'Distribution Options',
      fields: [
        {
          name: 'defaultMethod',
          type: 'select',
          label: 'Default Distribution Method',
          options: [
            { label: 'Direct (100% to assigned staff)', value: 'direct' },
            { label: 'Pool (Split equally)', value: 'pool' },
          ],
          defaultValue: 'direct',
        },
      ],
    },
    {
      name: 'digitalTipFee',
      type: 'number',
      label: 'Digital Tip Processing Fee (%)',
      defaultValue: 0,
      min: 0,
      max: 100,
      admin: {
        description: 'Percentage to deduct from digital tips to cover bank fees.',
      },
    },
  ],
};
