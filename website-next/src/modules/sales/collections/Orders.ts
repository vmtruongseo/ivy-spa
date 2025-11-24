import { CollectionConfig } from 'payload';

const Orders: CollectionConfig = {
  slug: 'orders',
  labels: {
    singular: 'Order',
    plural: 'Orders',
  },
  admin: {
    useAsTitle: 'id',
    group: 'Sales',
    defaultColumns: ['createdAt', 'status', 'total', 'customerInfo'],
  },
  access: {
    read: () => true,
    create: () => true,
    update: () => true,
    delete: () => true,
  },
  fields: [
    {
      name: 'status',
      type: 'select',
      defaultValue: 'pending',
      options: [
        { label: 'Pending', value: 'pending' },
        { label: 'Processing', value: 'processing' },
        { label: 'Completed', value: 'completed' },
        { label: 'Cancelled', value: 'cancelled' },
      ],
      required: true,
    },
    {
      name: 'items',
      type: 'array',
      required: true,
      fields: [
        {
          name: 'type',
          type: 'select',
          options: [
            { label: 'Service', value: 'service' },
            { label: 'Product', value: 'product' },
          ],
          required: true,
        },
        {
          name: 'product',
          type: 'relationship',
          relationTo: 'products',
          admin: {
            condition: (data, siblingData) => siblingData?.type === 'product',
          },
        },
        {
          name: 'service',
          type: 'relationship',
          relationTo: 'services',
          admin: {
            condition: (data, siblingData) => siblingData?.type === 'service',
          },
        },
        {
          name: 'quantity',
          type: 'number',
          required: true,
          min: 1,
          defaultValue: 1,
        },
        {
          name: 'price',
          type: 'number',
          required: true,
        },
        {
          name: 'staff',
          type: 'relationship',
          relationTo: 'staff',
          required: false,
        },
      ],
    },
    {
      name: 'total',
      type: 'number',
      required: true,
    },
    {
      name: 'booking',
      type: 'relationship',
      relationTo: 'bookings',
      required: false,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'tips',
      type: 'array',
      fields: [
        {
          name: 'staff',
          type: 'relationship',
          relationTo: 'staff',
          required: true,
        },
        {
          name: 'amount',
          type: 'number',
          required: true,
          min: 0,
        },
      ],
    },
    {
      name: 'totalTip',
      type: 'number',
      defaultValue: 0,
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'customerInfo',
      type: 'group',
      fields: [
        { name: 'fullName', type: 'text', required: true },
        { name: 'email', type: 'email' },
        { name: 'phone', type: 'text', required: true },
        { name: 'address', type: 'textarea' },
        {
            name: 'user',
            type: 'relationship',
            relationTo: 'users',
            required: false,
        }
      ],
    },
    {
      name: 'paymentMethod',
      type: 'select',
      options: [
        { label: 'Cash', value: 'cash' },
        { label: 'Credit Card', value: 'credit_card' },
        { label: 'Bank Transfer', value: 'bank_transfer' },
      ],
    },
  ],
};

export default Orders;
