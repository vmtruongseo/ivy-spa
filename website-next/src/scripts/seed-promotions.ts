import { getPayload } from 'payload'
import config from '../../payload.config'
import dotenv from 'dotenv'
import path from 'path'

dotenv.config({ path: path.resolve(process.cwd(), '.env') })

async function seed() {
  const payload = await getPayload({ config })

  try {
    console.log('Starting Promotions Seed...')

    // 1. Seed Category "Gift Cards"
    console.log('Checking Gift Cards category...')
    let giftCardCategory = (await payload.find({
      collection: 'categories',
      where: { slug: { equals: 'gift-cards' } },
    })).docs[0]

    if (!giftCardCategory) {
      console.log('Creating Gift Cards category...')
      giftCardCategory = await payload.create({
        collection: 'categories',
        data: {
          name: { en: 'Gift Cards', vi: 'Thẻ Quà Tặng' },
          slug: 'gift-cards',
          description: { en: 'Give the gift of beauty', vi: 'Trao tặng vẻ đẹp' },
        } as any,
      })
    }

    // 2. Seed Product "Gift Card"
    console.log('Checking Gift Card product...')
    const giftCardProduct = (await payload.find({
      collection: 'products',
      where: { slug: { equals: 'gift-card-standard' } },
    })).docs[0]

    if (!giftCardProduct) {
      console.log('Creating Gift Card product...')
      await payload.create({
        collection: 'products',
        data: {
          name: { en: 'Standard Gift Card', vi: 'Thẻ Quà Tặng Tiêu Chuẩn' },
          slug: 'gift-card-standard',
          category: giftCardCategory.id,
          price: 1000000, // 1M VND default
          description: { 
            en: 'The perfect gift for your loved ones.', 
            vi: 'Món quà hoàn hảo cho người thân yêu.' 
          },
          inStock: true,
        } as any,
      })
    }

    // 3. Seed Coupon "NEWMEMBER20"
    console.log('Checking NEWMEMBER20 coupon...')
    const newMemberCoupon = (await payload.find({
      collection: 'coupons',
      where: { code: { equals: 'NEWMEMBER20' } },
    })).docs[0]

    if (!newMemberCoupon) {
      console.log('Creating NEWMEMBER20 coupon...')
      await payload.create({
        collection: 'coupons',
        data: {
          code: 'NEWMEMBER20',
          title: { en: 'New Member Offer', vi: 'Ưu Đãi Thành Viên Mới' },
          description: { 
            en: 'Get 20% off your first service at IVY Spa.', 
            vi: 'Giảm ngay 20% cho lần trải nghiệm dịch vụ đầu tiên tại IVY Spa.' 
          },
          type: 'percentage',
          value: 20,
          isActive: true,
        } as any,
      })
    } else {
        // Update title/desc if missing (since we just added the fields)
        if (!newMemberCoupon.title) {
            console.log('Updating NEWMEMBER20 coupon with title/desc...')
            await payload.update({
                collection: 'coupons',
                id: newMemberCoupon.id,
                data: {
                    title: { en: 'New Member Offer', vi: 'Ưu Đãi Thành Viên Mới' },
                    description: { 
                        en: 'Get 20% off your first service at IVY Spa.', 
                        vi: 'Giảm ngay 20% cho lần trải nghiệm dịch vụ đầu tiên tại IVY Spa.' 
                    },
                } as any
            })
        }
    }

    // 4. Seed Coupon "SUMMER2025" (Example active coupon)
    console.log('Checking SUMMER2025 coupon...')
    const summerCoupon = (await payload.find({
      collection: 'coupons',
      where: { code: { equals: 'SUMMER2025' } },
    })).docs[0]

    if (!summerCoupon) {
      console.log('Creating SUMMER2025 coupon...')
      await payload.create({
        collection: 'coupons',
        data: {
          code: 'SUMMER2025',
          title: { en: 'Summer Vibes', vi: 'Chào Hè Rực Rỡ' },
          description: { 
            en: 'Cool down with 15% off all facial treatments.', 
            vi: 'Giải nhiệt mùa hè với ưu đãi 15% cho tất cả liệu trình chăm sóc da mặt.' 
          },
          type: 'percentage',
          value: 15,
          isActive: true,
        } as any,
      })
    }

    console.log('Promotions Seed Completed!')
    process.exit(0)
  } catch (error) {
    console.error('Error seeding promotions:', error)
    process.exit(1)
  }
}

seed()
