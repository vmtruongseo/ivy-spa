import { getPayloadClient } from '../src/lib/payload.js';

async function createTestPromotion() {
  const payload = await getPayloadClient();

  try {
    const promotion = await payload.create({
      collection: 'promotions',
      data: {
        title: { vi: 'Giảm giá 20%', en: '20% Off' },
        description: { vi: 'Giảm giá 20% cho tất cả dịch vụ', en: '20% off all services' },
        discountType: 'percentage',
        discountValue: 20,
        startDate: '2025-01-01',
        endDate: '2025-12-31',
        active: true,
        slug: '20-percent-off'
      }
    });

    console.log('Test promotion created:', promotion.id);
  } catch (error) {
    console.error('Error creating promotion:', error.message);
  }
}

createTestPromotion();