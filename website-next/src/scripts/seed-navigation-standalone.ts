import { getPayload } from 'payload'
import config from '../../payload.config'

async function seed() {
  const payload = await getPayload({ config })

  try {
    console.log('Starting Navigation Seed...')

    // 1. Header Menu
    const headerExists = await payload.find({
      collection: 'navigation',
      where: { location: { equals: 'header' } },
    })

    if (headerExists.totalDocs === 0) {
      // Create in EN (Default)
      const headerDoc = await payload.create({
        collection: 'navigation',
        locale: 'en',
        data: {
          title: 'Main Header Menu',
          location: 'header',
          items: [
            {
              label: 'Services',
              type: 'link',
              url: '/services',
            },
            {
              label: 'Products',
              type: 'link',
              url: '/products',
            },
            {
              label: 'About Us',
              type: 'link',
              url: '/about',
            },
            {
              label: 'Blog',
              type: 'link',
              url: '/blog',
            },
            {
              label: 'Contact',
              type: 'link',
              url: '/contact',
            },
          ],
        },
      })

      // Update in VI
      // We map the original items to preserve IDs (though Payload might handle matching by order if IDs missing, explicit IDs are safer)
      // Actually, for a fresh create, we can just map by index if we trust the order.
      // But let's just construct the VI items array. Since the array itself is NOT localized, 
      // updating it in VI might be tricky if we don't pass IDs.
      // If we pass IDs, we update the existing rows.
      
      if (headerDoc.items) {
        const viItems = headerDoc.items.map((item, index) => {
          const viLabels = ['Dịch Vụ', 'Sản Phẩm', 'Về Chúng Tôi', 'Bài Viết', 'Liên Hệ']
          return {
            id: item.id, // Important: Keep the same Row ID
            label: viLabels[index],
            type: item.type,
            url: item.url,
          }
        })

        await payload.update({
          collection: 'navigation',
          id: headerDoc.id,
          locale: 'vi',
          data: {
            items: viItems,
          },
        })
      }
      
      console.log('✅ Seeded Header Menu')
    } else {
      console.log('ℹ️ Header Menu already exists')
    }

    // 2. Footer Column 1
    const footer1Exists = await payload.find({
      collection: 'navigation',
      where: { location: { equals: 'footer-1' } },
    })

    if (footer1Exists.totalDocs === 0) {
      const f1Doc = await payload.create({
        collection: 'navigation',
        locale: 'en',
        data: {
          title: 'Footer - Về IVY Spa',
          location: 'footer-1',
          items: [
            { label: 'Brand Story', type: 'link', url: '/about' },
            { label: 'Our Team', type: 'link', url: '/team' },
            { label: 'Careers', type: 'link', url: '/careers' },
            { label: 'Contact', type: 'link', url: '/contact' },
          ],
        },
      })

      if (f1Doc.items) {
        const viLabels = ['Câu chuyện thương hiệu', 'Đội ngũ chuyên gia', 'Tuyển dụng', 'Liên hệ']
        const viItems = f1Doc.items.map((item, index) => ({
          id: item.id,
          label: viLabels[index],
          type: item.type,
          url: item.url,
        }))

        await payload.update({
          collection: 'navigation',
          id: f1Doc.id,
          locale: 'vi',
          data: { items: viItems },
        })
      }
      console.log('✅ Seeded Footer Column 1')
    } else {
      console.log('ℹ️ Footer Column 1 already exists')
    }

    // 3. Footer Column 2
    const footer2Exists = await payload.find({
      collection: 'navigation',
      where: { location: { equals: 'footer-2' } },
    })

    if (footer2Exists.totalDocs === 0) {
      const f2Doc = await payload.create({
        collection: 'navigation',
        locale: 'en',
        data: {
          title: 'Footer - Dịch Vụ',
          location: 'footer-2',
          items: [
            { label: 'Facial Care', type: 'link', url: '/services/category/facial' },
            { label: 'High-Tech Treatment', type: 'link', url: '/services/category/high-tech' },
            { label: 'Relax & Spa', type: 'link', url: '/services/category/spa' },
            { label: 'Cosmetic Tattooing', type: 'link', url: '/services/category/tattoo' },
          ],
        },
      })

      if (f2Doc.items) {
        const viLabels = ['Chăm sóc da mặt', 'Điều trị công nghệ cao', 'Thư giãn & Spa', 'Phun xăm thẩm mỹ']
        const viItems = f2Doc.items.map((item, index) => ({
          id: item.id,
          label: viLabels[index],
          type: item.type,
          url: item.url,
        }))

        await payload.update({
          collection: 'navigation',
          id: f2Doc.id,
          locale: 'vi',
          data: { items: viItems },
        })
      }
      console.log('✅ Seeded Footer Column 2')
    } else {
      console.log('ℹ️ Footer Column 2 already exists')
    }

    // 4. Footer Column 3
    const footer3Exists = await payload.find({
      collection: 'navigation',
      where: { location: { equals: 'footer-3' } },
    })

    if (footer3Exists.totalDocs === 0) {
      const f3Doc = await payload.create({
        collection: 'navigation',
        locale: 'en',
        data: {
          title: 'Footer - Hỗ Trợ',
          location: 'footer-3',
          items: [
            { label: 'Privacy Policy', type: 'link', url: '/legal/privacy-policy' },
            { label: 'Terms of Service', type: 'link', url: '/legal/terms-of-service' },
            { label: 'Booking Guide', type: 'link', url: '/booking-guide' },
            { label: 'FAQs', type: 'link', url: '/faq' },
          ],
        },
      })

      if (f3Doc.items) {
        const viLabels = ['Chính sách bảo mật', 'Điều khoản sử dụng', 'Hướng dẫn đặt lịch', 'Câu hỏi thường gặp']
        const viItems = f3Doc.items.map((item, index) => ({
          id: item.id,
          label: viLabels[index],
          type: item.type,
          url: item.url,
        }))

        await payload.update({
          collection: 'navigation',
          id: f3Doc.id,
          locale: 'vi',
          data: { items: viItems },
        })
      }
      console.log('✅ Seeded Footer Column 3')
    } else {
      console.log('ℹ️ Footer Column 3 already exists')
    }

    process.exit(0)
  } catch (error) {
    console.error('❌ Error seeding navigation:', error)
    process.exit(1)
  }
}

seed()
