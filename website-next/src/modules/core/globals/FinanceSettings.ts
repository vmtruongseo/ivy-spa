import { GlobalConfig } from 'payload';

const FinanceSettings: GlobalConfig = {
  slug: 'finance-settings',
  label: 'Finance & Tax Settings',
  access: {
    read: () => true,
    update: ({ req: { user } }) => Boolean(user?.roles?.includes('admin') || user?.roles?.includes('super-admin')),
  },
  fields: [
    {
      name: 'accountingMode',
      type: 'select',
      label: 'Accounting Mode',
      defaultValue: 'easy',
      options: [
        { label: 'Easy Mode (Cash Flow)', value: 'easy' },
        { label: 'Professional Mode (Accrual & Reports)', value: 'professional' },
      ],
      admin: {
        description: 'Easy Mode: Simple Income/Expense tracking. Professional Mode: Enables Invoices, Bills, and Financial Statements.',
      },
    },
    {
      name: 'currency',
      type: 'group',
      label: 'Currency Settings',
      fields: [
        {
          name: 'code',
          type: 'select',
          label: 'Currency Code',
          defaultValue: 'CAD',
          options: [
            { label: 'Canadian Dollar (CAD)', value: 'CAD' },
            { label: 'US Dollar (USD)', value: 'USD' },
            { label: 'Vietnamese Dong (VND)', value: 'VND' },
          ],
        },
        {
          name: 'symbol',
          type: 'text',
          label: 'Currency Symbol',
          defaultValue: '$',
        },
        {
          name: 'decimalPlaces',
          type: 'number',
          label: 'Decimal Places',
          defaultValue: 0,
          min: 0,
          max: 4,
          admin: {
            description: 'Number of decimal places for currency display (0-4). Default: 0 for VND, 2 for CAD/USD',
          },
        },
      ],
    },
    {
      name: 'locale',
      type: 'select',
      label: 'Locale (Number Format)',
      defaultValue: 'en-CA',
      options: [
        { label: 'English (Canada) - en-CA', value: 'en-CA' },
        { label: 'English (US) - en-US', value: 'en-US' },
        { label: 'Vietnamese - vi-VN', value: 'vi-VN' },
      ],
      admin: {
        description: 'Controls number formatting, date format, and thousand/decimal separators',
      },
    },
    {
      name: 'tax',
      type: 'group',
      label: 'Tax Configuration (VAT/HST)',
      fields: [
        {
          name: 'enableTax',
          type: 'checkbox',
          label: 'Enable Tax Calculation',
          defaultValue: true,
        },
        {
          name: 'taxIncludedInPrice',
          type: 'checkbox',
          label: 'Prices Include Tax',
          defaultValue: false,
          admin: {
            description: 'If checked, the price entered for services/products is considered the Gross price (including tax).',
          },
        },
        {
          name: 'taxName',
          type: 'text',
          label: 'Tax Name',
          defaultValue: 'HST',
          admin: {
            description: 'e.g. VAT, HST, GST',
          },
        },
        {
          name: 'taxRate',
          type: 'number',
          label: 'Tax Rate (%)',
          defaultValue: 13,
          min: 0,
          max: 100,
        },
        {
          name: 'taxID',
          type: 'text',
          label: 'Tax Registration ID',
          admin: {
            description: 'Displayed on Invoices',
          },
        },
      ],
    },
    {
      name: 'invoicing',
      type: 'group',
      label: 'Invoicing',
      fields: [
        {
          name: 'nextInvoiceNumber',
          type: 'number',
          label: 'Next Invoice Number',
          defaultValue: 1000,
        },
        {
          name: 'invoicePrefix',
          type: 'text',
          label: 'Invoice Prefix',
          defaultValue: 'INV-',
        },
        {
          name: 'footerNote',
          type: 'textarea',
          label: 'Invoice Footer Note',
          defaultValue: 'Thank you for your business!',
        },
      ],
    },
  ],
};

export default FinanceSettings;
