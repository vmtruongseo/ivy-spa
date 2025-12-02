import { GlobalConfig } from 'payload'

const InventorySettings: GlobalConfig = {
  slug: 'inventory-settings',
  label: 'Inventory Settings',
  access: {
    read: () => true,
    update: ({ req: { user } }) => Boolean(user?.roles?.includes('admin') || user?.roles?.includes('manager')),
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Stock Management',
          fields: [
            {
              name: 'lowStockThreshold',
              type: 'number',
              label: 'Global Low Stock Threshold',
              defaultValue: 10,
              admin: {
                description: 'Default threshold to trigger low stock alerts if not set on item level.',
              },
            },
            {
              name: 'enableAutoReorder',
              type: 'checkbox',
              label: 'Enable Auto-Reorder Suggestions',
              defaultValue: true,
            },
            {
              name: 'stockValuationMethod',
              type: 'select',
              label: 'Stock Valuation Method',
              defaultValue: 'fifo',
              options: [
                { label: 'FIFO (First In, First Out)', value: 'fifo' },
                { label: 'LIFO (Last In, First Out)', value: 'lifo' },
                { label: 'Weighted Average', value: 'weighted-average' },
              ],
            },
          ],
        },
        {
          label: 'Purchasing',
          fields: [
            {
              name: 'defaultTaxRate',
              type: 'number',
              label: 'Default Purchase Tax Rate (%)',
              defaultValue: 10,
            },
            {
              name: 'requirePOApproval',
              type: 'checkbox',
              label: 'Require Approval for Purchase Orders',
              defaultValue: true,
            },
          ],
        },
      ],
    },
  ],
}

export default InventorySettings
