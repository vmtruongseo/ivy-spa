import { CollectionConfig } from 'payload';
import { receiveStockOnPO } from '../hooks/receiveStockOnPO';

const PurchaseOrders: CollectionConfig = {
  slug: 'purchase-orders',
  hooks: {
    afterChange: [receiveStockOnPO],
  },
  admin: {
    group: 'Sales',
    useAsTitle: 'poNumber',
    defaultColumns: ['poNumber', 'supplier', 'status', 'totalAmount', 'expectedDate'],
  },
  fields: [
    {
      name: 'poNumber',
      type: 'text',
      required: true,
      unique: true,
    },
    {
      name: 'supplier',
      type: 'relationship',
      relationTo: 'suppliers',
      required: true,
    },
    {
      name: 'status',
      type: 'select',
      options: [
        { label: 'Draft', value: 'draft' },
        { label: 'Ordered', value: 'ordered' },
        { label: 'Received', value: 'received' },
        { label: 'Cancelled', value: 'cancelled' },
      ],
      defaultValue: 'draft',
      required: true,
    },
    {
      name: 'items',
      type: 'array',
      required: true,
      fields: [
        {
          name: 'item',
          type: 'relationship',
          relationTo: 'products',
          required: true,
        },
        {
          name: 'quantity',
          type: 'number',
          required: true,
          min: 1,
        },
        {
          name: 'unitCost',
          type: 'number',
          required: true,
          min: 0,
        },
        {
          name: 'total',
          type: 'number',
          admin: {
            readOnly: true,
          },
          hooks: {
            beforeValidate: [
              ({ siblingData }) => (siblingData.quantity || 0) * (siblingData.unitCost || 0),
            ],
          },
        },
      ],
    },
    {
      name: 'totalAmount',
      type: 'number',
      admin: {
        readOnly: true,
      },
      hooks: {
        beforeChange: [
          ({ data }) => {
            return (data?.items || []).reduce((sum: number, item: any) => sum + (item.total || 0), 0);
          },
        ],
      },
    },
    {
      name: 'expectedDate',
      type: 'date',
    },
    {
      name: 'receivedDate',
      type: 'date',
    },
    {
      name: 'notes',
      type: 'textarea',
    },
    {
      name: 'createdBy',
      type: 'relationship',
      relationTo: 'users',
      admin: {
        readOnly: true,
      },
    },
  ],
};

export default PurchaseOrders;
