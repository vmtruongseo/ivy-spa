import { GlobalConfig } from 'payload'

const IntegrationSettings: GlobalConfig = {
  slug: 'integration-settings',
  label: 'Integration Settings',
  access: {
    read: () => true,
    update: ({ req: { user } }) => Boolean(user?.roles?.includes('admin')),
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'SMS (Twilio)',
          fields: [
            {
              name: 'twilioAccountSid',
              type: 'text',
              label: 'Account SID',
              admin: {
                description: 'Found in Twilio Console',
              },
            },
            {
              name: 'twilioAuthToken',
              type: 'text',
              label: 'Auth Token',
              admin: {
                description: 'Keep this secret!',
              },
            },
            {
              name: 'twilioFromNumber',
              type: 'text',
              label: 'From Number',
              admin: {
                description: 'e.g., +1234567890',
              },
            },
          ],
        },
        {
          label: 'AI (OpenAI/Gemini)',
          fields: [
            {
              name: 'openaiApiKey',
              type: 'text',
              label: 'OpenAI API Key',
            },
            {
              name: 'geminiApiKey',
              type: 'text',
              label: 'Gemini API Key',
            },
            {
              name: 'aiModel',
              type: 'select',
              label: 'Preferred Model',
              options: [
                { label: 'GPT-4o', value: 'gpt-4o' },
                { label: 'Gemini Pro', value: 'gemini-pro' },
              ],
              defaultValue: 'gpt-4o',
            },
          ],
        },
        {
          label: 'Marketing (Meta/Google)',
          fields: [
            {
              name: 'facebookPixelId',
              type: 'text',
              label: 'Facebook Pixel ID',
            },
            {
              name: 'googleAnalyticsId',
              type: 'text',
              label: 'Google Analytics ID',
            },
          ],
        },
      ],
    },
  ],
}

export default IntegrationSettings
