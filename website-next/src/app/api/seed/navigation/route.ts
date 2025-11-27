import { getPayload } from 'payload'
import config from '@payload-config'
import { NextResponse } from 'next/server'

export async function GET() {
  const payload = await getPayload({ config })

  try {
    // 1. Header Menu
    const headerExists = await payload.find({
      collection: 'navigation',
      where: { location: { equals: 'header' } },
    })

    if (headerExists.totalDocs === 0) {
      await payload.create({
        collection: 'navigation',
        data: {
          title: 'Main Header Menu',
          location: 'header',
          items: [
            {
              label: { vi: 'Dịch Vụ', en: 'Services' } as any,
              type: 'link',
              url: '/services',
            },
            {
              label: { vi: 'Sản Phẩm', en: 'Products' } as any,
              type: 'link',
              url: '/products',
            },
            {
              label: { vi: 'Về Chúng Tôi', en: 'About Us' } as any,
              type: 'link',
              url: '/about',
            },
            {
              label: { vi: 'Bài Viết', en: 'Blog' } as any,
              type: 'link',
              url: '/blog',
            },
            {
              label: { vi: 'Liên Hệ', en: 'Contact' } as any,
              type: 'link',
              url: '/contact',
            },
          ],
        },
      })
      console.log('Seeded Header Menu')
    }

    // 2. Footer Column 1
    const footer1Exists = await payload.find({
      collection: 'navigation',
      where: { location: { equals: 'footer-1' } },
    })

    if (footer1Exists.totalDocs === 0) {
      await payload.create({
        collection: 'navigation',
        data: {
          title: 'Footer - Về IVY Spa',
          location: 'footer-1',
          items: [
            {
              label: { vi: 'Câu chuyện thương hiệu', en: 'Brand Story' } as any,
              type: 'link',
              url: '/about',
            },
            {
              label: { vi: 'Đội ngũ chuyên gia', en: 'Our Team' } as any,
              type: 'link',
              url: '/team',
            },
            {
              label: { vi: 'Tuyển dụng', en: 'Careers' } as any,
              type: 'link',
              url: '/careers',
            },
            {
              label: { vi: 'Liên hệ', en: 'Contact' } as any,
              type: 'link',
              url: '/contact',
            },
          ],
        },
      })
      console.log('Seeded Footer Column 1')
    }

    // 3. Footer Column 2
    const footer2Exists = await payload.find({
      collection: 'navigation',
      where: { location: { equals: 'footer-2' } },
    })

    if (footer2Exists.totalDocs === 0) {
      await payload.create({
        collection: 'navigation',
        data: {
          title: 'Footer - Dịch Vụ',
          location: 'footer-2',
          items: [
            {
              label: { vi: 'Chăm sóc da mặt', en: 'Facial Care' } as any,
              type: 'link',
              url: '/services/category/facial',
            },
            {
              label: { vi: 'Điều trị công nghệ cao', en: 'High-Tech Treatment' } as any,
              type: 'link',
              url: '/services/category/high-tech',
            },
            {
              label: { vi: 'Thư giãn & Spa', en: 'Relax & Spa' } as any,
              type: 'link',
              url: '/services/category/spa',
            },
            {
              label: { vi: 'Phun xăm thẩm mỹ', en: 'Cosmetic Tattooing' } as any,
              type: 'link',
              url: '/services/category/tattoo',
            },
          ],
        },
      })
      console.log('Seeded Footer Column 2')
    }

    // 4. Footer Column 3
    const footer3Exists = await payload.find({
      collection: 'navigation',
      where: { location: { equals: 'footer-3' } },
    })

    if (footer3Exists.totalDocs === 0) {
      await payload.create({
        collection: 'navigation',
        data: {
          title: 'Footer - Hỗ Trợ',
          location: 'footer-3',
          items: [
            {
              label: { vi: 'Chính sách bảo mật', en: 'Privacy Policy' } as any,
              type: 'link',
              url: '/legal/privacy-policy',
            },
            {
              label: { vi: 'Điều khoản sử dụng', en: 'Terms of Service' } as any,
              type: 'link',
              url: '/legal/terms-of-service',
            },
            {
              label: { vi: 'Hướng dẫn đặt lịch', en: 'Booking Guide' } as any,
              type: 'link',
              url: '/booking-guide',
            },
            {
              label: { vi: 'Câu hỏi thường gặp', en: 'FAQs' } as any,
              type: 'link',
              url: '/faq',
            },
          ],
        },
      })
      console.log('Seeded Footer Column 3')
    }

    return NextResponse.json({ success: true, message: 'Navigation seeded successfully' })
  } catch (error) {
    console.error('Error seeding navigation:', error)
    return NextResponse.json({ success: false, error: (error as any).message }, { status: 500 })
  }
}
