import { CollectionConfig } from 'payload';
import { isSelfOrHasLocationAccess, isAdmin } from '@/lib/access';

const Expenses: CollectionConfig = {
  slug: 'expenses',
  admin: {
    useAsTitle: 'title',
    group: 'Finance',
    defaultColumns: ['title', 'amount', 'date', 'category', 'location', 'status'],
  },
  access: {
    read: isSelfOrHasLocationAccess,
    create: isSelfOrHasLocationAccess,
    update: isSelfOrHasLocationAccess,
    delete: isAdmin,
  },
  indexes: [
    {
      fields: ['location', 'date'],
    },
    {
      fields: ['category'],
    },
  ],
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'amount',
      type: 'number',
      required: true,
      min: 0,
    },
    {
      name: 'currency',
      type: 'select',
      options: [
        { label: 'VND', value: 'VND' },
        { label: 'USD', value: 'USD' },
      ],
      defaultValue: 'VND',
    },
    {
      name: 'date',
      type: 'date',
      defaultValue: () => new Date().toISOString(),
      required: true,
    },
    {
      name: 'dueDate',
      type: 'date',
      admin: {
        description: 'For unpaid bills (Accounts Payable)',
        condition: (data) => data.status !== 'paid',
      },
    },
    {
      name: 'payee',
      type: 'text',
      label: 'Payee / Vendor',
    },
    {
      name: 'supplier',
      type: 'relationship',
      relationTo: 'suppliers',
      admin: {
        condition: (data) => !data.payee, // Show if payee text is empty, or just allow both
      },
    },
    {
      name: 'category',
      type: 'select',
      options: [
        { label: 'Rent', value: 'rent' },
        { label: 'Utilities', value: 'utilities' },
        { label: 'Salaries', value: 'salaries' },
        { label: 'Inventory Purchase', value: 'inventory' },
        { label: 'Marketing', value: 'marketing' },
        { label: 'Maintenance', value: 'maintenance' },
        { label: 'Other', value: 'other' },
      ],
      required: true,
    },
    {
      name: 'location',
      type: 'relationship',
      relationTo: 'locations',
      required: true,
    },
    {
      name: 'status',
      type: 'select',
      options: [
        { label: 'Pending', value: 'pending' },
        { label: 'Approved', value: 'approved' },
        { label: 'Paid', value: 'paid' },
        { label: 'Rejected', value: 'rejected' },
      ],
      defaultValue: 'pending',
    },
    {
      name: 'paymentMethod',
      type: 'select',
      options: [
        { label: 'Cash', value: 'cash' },
        { label: 'Bank Transfer', value: 'bank_transfer' },
        { label: 'Credit Card', value: 'credit_card' },
      ],
    },
    {
      name: 'attachments',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'notes',
      type: 'textarea',
    },
    {
      name: 'requestedBy',
      type: 'relationship',
      relationTo: 'users',
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'approvedBy',
      type: 'relationship',
      relationTo: 'users',
    },
  ],
};

export default Expenses;
