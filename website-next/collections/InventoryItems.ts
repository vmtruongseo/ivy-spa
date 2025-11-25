import { CollectionConfig } from 'payload';

const InventoryItems: CollectionConfig = {
  slug: 'inventory-items',
  admin: {
    useAsTitle: 'name',
    group: 'Inventory',
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'sku',
      type: 'text',
      unique: true,
      required: true,
    },
    {
      name: 'type',
      type: 'select',
      options: [
        { label: 'Retail Product', value: 'retail' },
        { label: 'Consumable', value: 'consumable' },
        { label: 'Asset', value: 'asset' },
      ],
      required: true,
    },
    {
      name: 'unit',
      type: 'select',
      options: [
        { label: 'Piece (pcs)', value: 'pcs' },
        { label: 'Milliliter (ml)', value: 'ml' },
        { label: 'Gram (g)', value: 'g' },
        { label: 'Box', value: 'box' },
        { label: 'Set', value: 'set' },
      ],
      required: true,
    },
    {
      name: 'costPrice',
      type: 'number',
      label: 'Cost Price (Import)',
    },
    {
      name: 'retailPrice',
      type: 'number',
      label: 'Retail Price (Selling)',
      admin: {
        condition: (data) => data.type === 'retail',
      },
    },
    {
      name: 'linkedProduct',
      type: 'relationship',
      relationTo: 'products',
      label: 'Linked E-commerce Product',
      admin: {
        condition: (data) => data.type === 'retail',
        description: 'Link to public product for e-commerce sync',
      },
    },
    {
      name: 'supplier',
      type: 'relationship',
      relationTo: 'suppliers',
    },
    {
      name: 'minThreshold',
      type: 'number',
      label: 'Global Low Stock Alert Threshold',
      defaultValue: 10,
    },
  ],
};

export default InventoryItems;
