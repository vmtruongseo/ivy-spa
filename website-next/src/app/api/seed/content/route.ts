import { NextResponse } from 'next/server';
import { getPayloadClient } from '@/lib/payload';

// ============= HERO SLIDER DATA =============
const SLIDES_EN = [
    {
        type: 'image',
        imageUrl: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1920&q=80',
        title: 'Medical Aesthetics & Premium Spa Experience',
        highlightText: 'Where advanced technology meets personalized care.',
        description: '',
        primaryAction: { label: 'Explore Services', type: 'link', url: '/services' },
    },
    {
        type: 'image',
        imageUrl: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=1920&q=80',
        title: 'Exclusive Offers – Scarborough Branch Only',
        highlightText: 'Regular price $190 → Special $149',
        description: 'Bring 1 guest for Free (only $190 for two people). Buy 5 Get 1 Free | Buy 10 Get 3 Free.',
        primaryAction: { label: 'Book at Scarborough', type: 'booking' },
        secondaryAction: { label: 'Contact Us', type: 'link', url: '/contact' },
    },
    {
        type: 'image',
        imageUrl: 'https://images.unsplash.com/photo-1560750588-73207b1ef5b8?w=1920&q=80',
        title: 'IVY Beauty & Spa – Mississauga',
        highlightText: 'Buy 5 Get 1 Free | Buy 10 Get 3 Free',
        description: 'Available at IVY Beauty & Spa – Mississauga',
        primaryAction: { label: 'Book at Mississauga', type: 'booking' },
        secondaryAction: { label: 'Contact Us', type: 'link', url: '/contact' },
    },
    {
        type: 'image',
        imageUrl: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=1920&q=80',
        title: 'XERF SKIN LIFTING & REJUVENATION TECHNOLOGY',
        highlightText: 'The Future of Non-Invasive Rejuvenation',
        description: 'XERF is a next-generation, non-invasive skin lifting and rejuvenation technology.',
        primaryAction: { label: 'Learn More', type: 'link', url: '/services/xerf-skin-lifting' },
    },
    {
        type: 'image',
        imageUrl: 'https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=1920&q=80',
        title: 'The IVY Expert Team',
        highlightText: 'Founder – Ivy Nguyễn | Medical Director – Dr. Johnny Nguyễn',
        description: 'Medical Esthetician – Thanh Phan | Nurse – Tiffany Nguyễn',
        primaryAction: { label: 'Meet Our Team', type: 'link', url: '/about' },
    },
];

const SLIDES_VI = [
    {
        type: 'image',
        imageUrl: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1920&q=80',
        title: 'Thẩm Mỹ Y Khoa & Trải Nghiệm Spa Cao Cấp',
        highlightText: 'Nơi công nghệ tiên tiến gặp gỡ sự chăm sóc tận tâm.',
        description: '',
        primaryAction: { label: 'Khám Phá Dịch Vụ', type: 'link', url: '/services' },
    },
    {
        type: 'image',
        imageUrl: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=1920&q=80',
        title: 'Ưu Đãi Độc Quyền – Chi Nhánh Scarborough',
        highlightText: 'Giá thường $190 → Đặc biệt $149',
        description: 'Miễn phí cho 1 khách đi cùng (chỉ $190 cho hai người). Mua 5 Tặng 1 | Mua 10 Tặng 3.',
        primaryAction: { label: 'Đặt Lịch Tại Scarborough', type: 'booking' },
        secondaryAction: { label: 'Liên Hệ Ngay', type: 'link', url: '/contact' },
    },
    {
        type: 'image',
        imageUrl: 'https://images.unsplash.com/photo-1560750588-73207b1ef5b8?w=1920&q=80',
        title: 'IVY Beauty & Spa – Mississauga',
        highlightText: 'Mua 5 Tặng 1 | Mua 10 Tặng 3',
        description: 'Áp dụng tại IVY Beauty & Spa – Mississauga',
        primaryAction: { label: 'Đặt Lịch Tại Mississauga', type: 'booking' },
        secondaryAction: { label: 'Liên Hệ Ngay', type: 'link', url: '/contact' },
    },
    {
        type: 'image',
        imageUrl: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=1920&q=80',
        title: 'CÔNG NGHỆ NÂNG CƠ & TRẺ HÓA DA XERF',
        highlightText: 'Tương Lai Của Trẻ Hóa Không Xâm Lấn',
        description: 'XERF là công nghệ nâng cơ và trẻ hóa da không xâm lấn thế hệ mới.',
        primaryAction: { label: 'Tìm Hiểu Thêm', type: 'link', url: '/services/xerf-skin-lifting' },
    },
    {
        type: 'image',
        imageUrl: 'https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=1920&q=80',
        title: 'Đội Ngũ Chuyên Gia IVY',
        highlightText: 'Nhà Sáng Lập – Ivy Nguyễn | Giám Đốc Y Khoa – Dr. Johnny Nguyễn',
        description: 'Chuyên Viên Thẩm Mỹ Y Khoa – Thanh Phan | Y Tá – Tiffany Nguyễn',
        primaryAction: { label: 'Gặp Gỡ Đội Ngũ', type: 'link', url: '/about' },
    },
];

export async function GET() {
    return NextResponse.json({
        message: 'Content Seed API',
        endpoints: {
            'POST /api/seed/content': 'Seed all content (slider, categories, services)',
            'POST /api/seed/content?type=slider': 'Seed home slider only',
            'POST /api/seed/content?type=categories': 'Seed service categories only',
            'POST /api/seed/content?type=services': 'Seed services only',
        }
    });
}

export async function POST(request: Request) {
    const url = new URL(request.url);
    const type = url.searchParams.get('type') || 'all';

    const results: Record<string, any> = {};

    try {
        const payload = await getPayloadClient();

        // Seed Home Slider
        if (type === 'all' || type === 'slider') {
            console.log('Seeding Home Slider...');

            const enResult = await payload.updateGlobal({
                slug: 'home-page',
                locale: 'en',
                data: {
                    title: 'Home',
                    heroSlides: SLIDES_EN as any,
                },
            });

            const viSlides = SLIDES_VI.map((slide, index) => ({
                ...slide,
                id: (enResult as any).heroSlides?.[index]?.id,
            }));

            await payload.updateGlobal({
                slug: 'home-page',
                locale: 'vi',
                data: {
                    title: 'Trang Chủ',
                    heroSlides: viSlides as any,
                },
            });

            results.slider = { success: true, message: '5 slides seeded for EN and VI' };
        }

        // Seed Categories (from services.json)
        if (type === 'all' || type === 'categories') {
            console.log('Seeding Service Categories...');

            // Read services.json
            const fs = await import('fs');
            const path = await import('path');
            const dataPath = path.join(process.cwd(), '../Website/assets/data/services.json');

            if (fs.existsSync(dataPath)) {
                const servicesData = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));
                let created = 0, updated = 0;

                for (const cat of servicesData.categories || []) {
                    const existing = await payload.find({
                        collection: 'categories',
                        where: { slug: { equals: cat.id } },
                        limit: 1,
                    });

                    if (existing.docs.length > 0) {
                        await payload.update({
                            collection: 'categories',
                            id: existing.docs[0].id,
                            locale: 'en',
                            data: { name: cat.name.en, description: cat.description?.en },
                        });
                        await payload.update({
                            collection: 'categories',
                            id: existing.docs[0].id,
                            locale: 'vi',
                            data: { name: cat.name.vi, description: cat.description?.vi },
                        });
                        updated++;
                    } else {
                        const newCat = await (payload.create as any)({
                            collection: 'categories',
                            locale: 'vi',
                            data: { name: cat.name.vi, slug: cat.id, type: 'service', description: cat.description?.vi },
                        });
                        await payload.update({
                            collection: 'categories',
                            id: newCat.id,
                            locale: 'en',
                            data: { name: cat.name.en, description: cat.description?.en },
                        });
                        created++;
                    }
                }

                results.categories = { success: true, created, updated };
            } else {
                results.categories = { success: false, error: 'services.json not found' };
            }
        }

        // Seed Services (from services.json)
        if (type === 'all' || type === 'services') {
            console.log('Seeding Services...');

            const fs = await import('fs');
            const path = await import('path');
            const dataPath = path.join(process.cwd(), '../Website/assets/data/services.json');

            if (fs.existsSync(dataPath)) {
                const servicesData = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));
                let created = 0, updated = 0, skipped = 0;

                // Build category lookup
                const catLookup: Record<string, string> = {};
                const allCats = await payload.find({ collection: 'categories', limit: 100 });
                for (const c of allCats.docs) {
                    catLookup[c.slug as string] = c.id;
                }

                for (const svc of servicesData.services || []) {
                    if (svc.categoryId === 'packages' || svc.isPackage) {
                        skipped++;
                        continue;
                    }

                    const existing = await payload.find({
                        collection: 'services',
                        where: { slug: { equals: svc.id } },
                        limit: 1,
                    });

                    const categoryId = catLookup[svc.categoryId];

                    if (existing.docs.length > 0) {
                        await payload.update({
                            collection: 'services',
                            id: existing.docs[0].id,
                            locale: 'en',
                            data: { name: svc.name.en, price: svc.price, duration: svc.duration },
                        });
                        await payload.update({
                            collection: 'services',
                            id: existing.docs[0].id,
                            locale: 'vi',
                            data: { name: svc.name.vi },
                        });
                        updated++;
                    } else if (categoryId) {
                        const newSvc = await (payload.create as any)({
                            collection: 'services',
                            locale: 'vi',
                            data: {
                                name: svc.name.vi,
                                slug: svc.id,
                                category: categoryId,
                                price: svc.price,
                                duration: svc.duration,
                                isInternal: false,
                            },
                        });
                        await payload.update({
                            collection: 'services',
                            id: newSvc.id,
                            locale: 'en',
                            data: { name: svc.name.en },
                        });
                        created++;
                    } else {
                        skipped++;
                    }
                }

                results.services = { success: true, created, updated, skipped };
            } else {
                results.services = { success: false, error: 'services.json not found' };
            }
        }

        return NextResponse.json({ success: true, results });
    } catch (error) {
        console.error('Seeding Error:', error);
        return NextResponse.json({
            success: false,
            error: (error as Error).message,
            stack: (error as Error).stack,
        }, { status: 500 });
    }
}
