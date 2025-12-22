import { getPayload } from 'payload'
import config from '../../payload.config'

async function seedContactPage() {
    const payload = await getPayload({ config })

    console.log('--- Seeding Contact Page ---')

    // Check if page exists
    const { docs } = await payload.find({
        collection: 'pages',
        where: {
            slug: {
                equals: 'contact',
            },
        },
    })

    const heroData = {
        blockType: 'contactHero' as const,
        heading: "Chúng Tôi Luôn Sẵn Ràng\nLắng Nghe Bạn",
        subheading: "Đội ngũ tư vấn viên chuyên nghiệp của IVY sẽ hỗ trợ bạn 24/7. Liên hệ ngay để được tư vấn miễn phí và đặt lịch hẹn.",
        hotline: "905-232-7899",
        email: "IvyBeautyAndSpa@gmail.com",
        facebook: "ivybeautyspainc"
    };

    const locationsData = {
        blockType: 'contactLocations' as const,
        title: "{count} Chi Nhánh Tại Canada",
        description: "Tất cả chi nhánh đều được trang bị cơ sở vật chất hiện đại và đội ngũ chuyên gia giàu kinh nghiệm."
    };

    const layout = [heroData, locationsData];

    if (docs.length > 0) {
        console.log('Updating existing Contact Page...')
        await payload.update({
            collection: 'pages',
            id: docs[0].id,
            data: {
                layout: layout,
            }
        })
    } else {
        console.log('Creating new Contact Page...')
        await payload.create({
            collection: 'pages',
            data: {
                title: 'Liên Hệ',
                slug: 'contact',
                layout: layout,
            }
        })
    }

    console.log('Contact Page seeded with correct blocks.')
    process.exit(0)
}

seedContactPage()
