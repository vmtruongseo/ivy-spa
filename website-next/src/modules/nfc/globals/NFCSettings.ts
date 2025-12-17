import { GlobalConfig } from 'payload';

const NFCSettings: GlobalConfig = {
  slug: 'nfc-settings',
  label: 'NFC & Fraud Settings',
  access: {
    read: () => true,
    update: ({ req: { user } }) => Boolean(user?.roles?.includes('admin') || user?.roles?.includes('super-admin')),
  },
  fields: [
    {
      name: 'fraudDetection',
      type: 'group',
      label: 'Fraud Detection Thresholds',
      fields: [
        {
          name: 'enabled',
          type: 'checkbox',
          label: 'Enable Fraud Detection',
          defaultValue: true,
        },
        {
          name: 'velocityLimitMinutes',
          type: 'number',
          label: 'Velocity Time Window (Minutes)',
          defaultValue: 5,
          min: 1,
          admin: {
            description: 'Time window to check for excessive transactions.',
          },
        },
        {
          name: 'maxTransactionsPerWindow',
          type: 'number',
          label: 'Max Transactions per Window',
          defaultValue: 3,
          min: 1,
          admin: {
            description: 'Maximum allowed transactions within the time window.',
          },
        },
        {
          name: 'maxSpeedKmh',
          type: 'number',
          label: 'Max Travel Speed (km/h)',
          defaultValue: 800,
          min: 1,
          admin: {
            description: 'Maximum realistic travel speed between two transaction locations.',
          },
        },
      ],
    },
  ],
};

export default NFCSettings;
