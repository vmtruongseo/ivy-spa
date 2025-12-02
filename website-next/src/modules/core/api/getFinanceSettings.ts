import { getPayloadClient } from '@/lib/payload';

export async function getFinanceSettings() {
  const payload = await getPayloadClient();
  try {
    const settings = await payload.findGlobal({
      slug: 'finance-settings',
    });
    return settings;
  } catch (error) {
    console.error('Error fetching finance settings:', error);
    return null;
  }
}
