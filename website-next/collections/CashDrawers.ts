import { CollectionConfig } from 'payload';

const CashDrawers: CollectionConfig = {
  slug: 'cash-drawers',
  admin: {
    useAsTitle: 'id',
    group: 'Finance',
    defaultColumns: ['location', 'openedAt', 'closedAt', 'status', 'openingBalance', 'closingBalance'],
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'location',
      type: 'relationship',
      relationTo: 'locations',
      required: true,
    },
    {
      name: 'openedBy',
      type: 'relationship',
      relationTo: 'users',
      required: true,
    },
    {
      name: 'closedBy',
      type: 'relationship',
      relationTo: 'users',
    },
    {
      name: 'openedAt',
      type: 'date',
      required: true,
      defaultValue: () => new Date().toISOString(),
    },
    {
      name: 'closedAt',
      type: 'date',
    },
    {
      name: 'status',
      type: 'select',
      options: [
        { label: 'Open', value: 'open' },
        { label: 'Closed', value: 'closed' },
      ],
      defaultValue: 'open',
    },
    {
      name: 'openingBalance',
      type: 'number',
      required: true,
      min: 0,
    },
    {
      name: 'closingBalance',
      type: 'number',
      min: 0,
    },
    {
      name: 'expectedBalance',
      type: 'number',
      admin: {
        description: 'Calculated from Opening + Sales - Expenses',
        readOnly: true,
      },
    },
    {
      name: 'discrepancy',
      type: 'number',
      admin: {
        description: 'Closing - Expected',
        readOnly: true,
      },
    },
    {
      name: 'notes',
      type: 'textarea',
    },
    {
      name: 'transactions',
      type: 'array',
      admin: {
        readOnly: true,
      },
      fields: [
        {
          name: 'type',
          type: 'select',
          options: [
            { label: 'Sale', value: 'sale' },
            { label: 'Expense', value: 'expense' },
            { label: 'Refund', value: 'refund' },
          ],
        },
        {
          name: 'amount',
          type: 'number',
        },
        {
          name: 'referenceId',
          type: 'text', // Could be Order ID or Expense ID
        },
        {
          name: 'timestamp',
          type: 'date',
        },
      ],
    },
  ],
};

export default CashDrawers;
