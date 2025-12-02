import { CollectionConfig } from 'payload';

const Payrolls: CollectionConfig = {
  slug: 'payrolls',
  admin: {
    group: 'HR',
    useAsTitle: 'period',
  },
  fields: [
    {
      name: 'period',
      type: 'text',
      required: true,
      admin: {
        placeholder: 'YYYY-MM',
        description: 'e.g., 2025-11',
      },
    },
    {
      name: 'staff',
      type: 'relationship',
      relationTo: 'users',
      required: true,
    },
    {
      name: 'baseSalary',
      type: 'number',
      required: true,
      defaultValue: 0,
    },
    {
      name: 'hourlyRate',
      type: 'number',
      defaultValue: 0,
      admin: {
        description: 'Hourly rate for part-time staff',
      },
    },
    {
      name: 'totalHours',
      type: 'number',
      defaultValue: 0,
      admin: {
        readOnly: true,
        description: 'Total hours worked from Attendance',
      },
    },
    {
      name: 'commissionAmount',
      type: 'number',
      defaultValue: 0,
    },
    {
      name: 'tipsAmount',
      type: 'number',
      defaultValue: 0,
    },
    {
      name: 'deductions',
      type: 'array',
      fields: [
        {
          name: 'reason',
          type: 'text',
        },
        {
          name: 'amount',
          type: 'number',
        },
      ],
    },
    {
      name: 'bonus',
      type: 'number',
      defaultValue: 0,
    },
    {
      name: 'totalSalary',
      type: 'number',
      label: 'Net Salary',
      admin: {
        readOnly: true,
      },
      hooks: {
        beforeChange: [
          ({ siblingData }) => {
            const base = siblingData.baseSalary || 0;
            const comm = siblingData.commissionAmount || 0;
            const tips = siblingData.tipsAmount || 0;
            const bonus = siblingData.bonus || 0;
            const deductions = Array.isArray(siblingData.deductions) 
              ? siblingData.deductions.reduce((acc: number, curr: any) => acc + (curr.amount || 0), 0) 
              : 0;
            return base + comm + tips + bonus - deductions;
          }
        ]
      }
    },
    {
      name: 'status',
      type: 'select',
      options: [
        { label: 'Draft', value: 'draft' },
        { label: 'Approved', value: 'approved' },
        { label: 'Paid', value: 'paid' },
      ],
      defaultValue: 'draft',
    },
  ],
};

export default Payrolls;
