import { GlobalConfig } from 'payload'

const MarketingSettings: GlobalConfig = {
  slug: 'marketing-settings',
  label: 'Marketing Settings',
  access: {
    read: () => true,
    update: ({ req: { user } }) => Boolean(user?.roles?.includes('admin') || user?.roles?.includes('manager')),
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Loyalty Program',
          fields: [
            {
              name: 'enableLoyaltyProgram',
              type: 'checkbox',
              label: 'Enable Loyalty Program',
              defaultValue: true,
            },
            {
              name: 'pointsPerCurrencyUnit',
              type: 'number',
              label: 'Points Earned per 1000 VND',
              defaultValue: 1,
              admin: {
                condition: (data, siblingData) => siblingData?.enableLoyaltyProgram,
              },
            },
            {
              name: 'redemptionRate',
              type: 'number',
              label: 'Redemption Value (VND per Point)',
              defaultValue: 1000,
              admin: {
                condition: (data, siblingData) => siblingData?.enableLoyaltyProgram,
              },
            },
          ],
        },
        {
          label: 'Communication',
          fields: [
            {
              name: 'defaultEmailSender',
              type: 'text',
              label: 'Default Email Sender Name',
              defaultValue: 'IVY Beauty & Spa',
            },
            {
              name: 'smsProvider',
              type: 'select',
              label: 'SMS Provider',
              defaultValue: 'manual',
              options: [
                { label: 'Manual (Log Only)', value: 'manual' },
                { label: 'Twilio', value: 'twilio' },
                { label: 'VNPT', value: 'vnpt' },
                { label: 'Viettel', value: 'viettel' },
              ],
            },
          ],
        },
        {
          label: 'Tracking & Integrations',
          fields: [
            {
              name: 'fbPixelId',
              type: 'text',
              label: 'Facebook Pixel ID',
            },
            {
              name: 'googleAnalyticsId',
              type: 'text',
              label: 'Google Analytics ID (G-XXXXXXXXXX)',
            },
            {
              name: 'gtmId',
              type: 'text',
              label: 'Google Tag Manager ID (GTM-XXXXXXX)',
            },
          ],
        },
      ],
    },
  ],
}

export default MarketingSettings
