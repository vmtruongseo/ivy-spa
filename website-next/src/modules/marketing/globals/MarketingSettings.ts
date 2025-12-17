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
          label: 'Reviews',
          fields: [
            {
              name: 'googleReviewUrl',
              type: 'text',
              label: 'Google Maps Review URL',
              admin: {
                description: 'Direct link to leave a review on Google Maps (for 5-star ratings)',
              },
            },
            {
              name: 'facebookReviewUrl',
              type: 'text',
              label: 'Facebook Review URL',
            },
          ],
        },
        {
          label: 'Tracking & Integrations',
          fields: [
            {
              name: 'facebook',
              type: 'group',
              label: 'Facebook Integration',
              fields: [
                {
                  name: 'enabled',
                  type: 'checkbox',
                  label: 'Enable Facebook Integration',
                },
                {
                  name: 'pixelId',
                  type: 'text',
                  label: 'Facebook Pixel ID',
                },
                {
                  name: 'adAccountId',
                  type: 'text',
                  label: 'Ad Account ID',
                },
                {
                  name: 'accessToken',
                  type: 'text',
                  label: 'Access Token',
                },
              ],
            },
            {
              name: 'googleAds',
              type: 'group',
              label: 'Google Ads Integration',
              fields: [
                {
                  name: 'enabled',
                  type: 'checkbox',
                  label: 'Enable Google Ads',
                },
                {
                  name: 'customerId',
                  type: 'text',
                  label: 'Customer ID',
                },
                {
                  name: 'developerToken',
                  type: 'text',
                  label: 'Developer Token',
                },
                {
                  name: 'refreshToken',
                  type: 'text',
                  label: 'Refresh Token',
                },
                {
                  name: 'clientId',
                  type: 'text',
                  label: 'Client ID',
                },
                {
                  name: 'clientSecret',
                  type: 'text',
                  label: 'Client Secret',
                },
              ],
            },
            {
              name: 'googleBusiness',
              type: 'group',
              label: 'Google Business Profile (GMB)',
              fields: [
                {
                  name: 'enabled',
                  type: 'checkbox',
                  label: 'Enable GMB Sync',
                },
                {
                  name: 'accountId',
                  type: 'text',
                  label: 'Account ID',
                },
                {
                  name: 'locationId',
                  type: 'text',
                  label: 'Location ID',
                },
                {
                  name: 'accessToken',
                  type: 'text',
                  label: 'Access Token (or use shared Google Auth)',
                },
                {
                  name: 'lastSync',
                  type: 'date',
                  label: 'Last Sync Time',
                  admin: {
                    readOnly: true,
                  }
                },
              ],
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
