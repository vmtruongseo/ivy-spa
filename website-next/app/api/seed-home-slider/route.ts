'use server';
import { NextResponse } from 'next/server';
import { getPayloadClient } from '@/lib/payload';

// Bilingual Hero Slides Data - fully localized
const HERO_SLIDES_BILINGUAL = [
    {
        type: 'image',
        imageUrl: { en: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1920&q=80', vi: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1920&q=80' },
        title: { en: 'Medical Aesthetics & Premium Spa Experience', vi: 'Thẩm Mỹ Y Khoa & Trải Nghiệm Spa Cao Cấp' },
        highlightText: { en: 'Where advanced technology meets personalized care.', vi: 'Nơi công nghệ tiên tiến gặp gỡ sự chăm sóc tận tâm.' },
        description: { en: 'Experience the best of medical aesthetics and spa treatments.', vi: 'Trải nghiệm dịch vụ thẩm mỹ y khoa và spa tốt nhất.' },
        primaryAction: {
            label: { en: 'Explore Services', vi: 'Khám Phá Dịch Vụ' },
            type: 'link',
            url: { en: '/services', vi: '/services' },
        },
        secondaryAction: {
            label: { en: 'Book Now', vi: 'Đặt Lịch Ngay' },
            type: 'booking',
            url: { en: '#', vi: '#' },
        },
    },
    {
        type: 'image',
        imageUrl: { en: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=1920&q=80', vi: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=1920&q=80' },
        title: { en: 'Exclusive Offers – Scarborough Branch', vi: 'Ưu Đãi Độc Quyền – Chi Nhánh Scarborough' },
        highlightText: { en: 'Regular $190 → Special $149', vi: 'Giá thường $190 → Đặc biệt $149' },
        description: { en: 'Bring 1 guest for Free. Buy 5 Get 1 Free | Buy 10 Get 3 Free.', vi: 'Miễn phí cho 1 khách đi cùng. Mua 5 Tặng 1 | Mua 10 Tặng 3.' },
        primaryAction: {
            label: { en: 'Book at Scarborough', vi: 'Đặt Lịch Tại Scarborough' },
            type: 'booking',
            url: { en: '#', vi: '#' },
        },
        secondaryAction: {
            label: { en: 'Contact Us', vi: 'Liên Hệ Ngay' },
            type: 'link',
            url: { en: '/contact', vi: '/contact' },
        },
    },
    {
        type: 'image',
        imageUrl: { en: 'https://images.unsplash.com/photo-1629904853716-600abd17529c?w=1920&q=80', vi: 'https://images.unsplash.com/photo-1629904853716-600abd17529c?w=1920&q=80' },
        title: { en: 'Advanced Skincare Technology', vi: 'Công Nghệ Chăm Sóc Da Tiên Tiến' },
        highlightText: { en: 'FDA-Approved Treatments', vi: 'Liệu Pháp Được FDA Chứng Nhận' },
        description: { en: 'Pico Laser, HIFU, Thermage and more – imported from USA and Korea.', vi: 'Pico Laser, HIFU, Thermage và nhiều hơn nữa – nhập khẩu từ Mỹ và Hàn Quốc.' },
        primaryAction: {
            label: { en: 'Learn More', vi: 'Tìm Hiểu Thêm' },
            type: 'link',
            url: { en: '/services', vi: '/services' },
        },
        secondaryAction: {
            label: { en: 'Book Consultation', vi: 'Đặt Lịch Tư Vấn' },
            type: 'booking',
            url: { en: '#', vi: '#' },
        },
    },
];

// Bilingual Social Proof Data
const SOCIAL_PROOF_BILINGUAL = [
    {
        value: '4.9',
        label: { en: 'Average Rating', vi: 'Đánh Giá Trung Bình' },
        sublabel: { en: 'From 2,847 reviews', vi: 'Từ 2,847 đánh giá' },
        icon: 'Star',
    },
    {
        value: '10,000+',
        label: { en: 'Happy Clients', vi: 'Khách Hàng Hài Lòng' },
        sublabel: { en: 'At 3 branches', vi: 'Tại 3 chi nhánh' },
        icon: 'Users',
    },
    {
        value: '98%',
        label: { en: 'Return Rate', vi: 'Tỷ Lệ Quay Lại' },
        sublabel: { en: 'Loyal customers', vi: 'Khách hàng trung thành' },
        icon: 'BadgeCheck',
    },
];

export async function GET() {
    try {
        const payload = await getPayloadClient();
        console.log('[Seed Home Slider] Starting bilingual seed...');

        // --- Step 1: Seed English Data ---
        const heroSlidesEN = [
            {
                type: 'image',
                imageUrl: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1920&q=80',
                title: 'Medical Aesthetics & Premium Spa Experience',
                highlightText: 'Where advanced technology meets personalized care.',
                description: 'Experience the best of medical aesthetics and spa treatments.',
                primaryAction: { label: 'Explore Services', type: 'link', url: '/services' },
                secondaryAction: { label: 'Book Now', type: 'booking', url: '#' },
            },
            {
                type: 'image',
                imageUrl: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=1920&q=80',
                title: 'Exclusive Offers – Scarborough Branch',
                highlightText: 'Regular $190 → Special $149',
                description: 'Bring 1 guest for Free. Buy 5 Get 1 Free | Buy 10 Get 3 Free.',
                primaryAction: { label: 'Book at Scarborough', type: 'booking', url: '#' },
                secondaryAction: { label: 'Contact Us', type: 'link', url: '/contact' },
            },
            {
                type: 'image',
                imageUrl: 'https://images.unsplash.com/photo-1629904853716-600abd17529c?w=1920&q=80',
                title: 'Advanced Skincare Technology',
                highlightText: 'FDA-Approved Treatments',
                description: 'Pico Laser, HIFU, Thermage – imported from USA and Korea.',
                primaryAction: { label: 'Learn More', type: 'link', url: '/services' },
                secondaryAction: { label: 'Book Consultation', type: 'booking', url: '#' },
            },
        ];

        const socialProofEN = [
            { value: '4.9', label: 'Average Rating', sublabel: 'From 2,847 reviews', icon: 'Star' },
            { value: '10,000+', label: 'Happy Clients', sublabel: 'At 3 branches', icon: 'Users' },
            { value: '98%', label: 'Return Rate', sublabel: 'Loyal customers', icon: 'BadgeCheck' },
        ];

        console.log('[Seed Home Slider] Updating EN locale...');
        const enResult = await payload.updateGlobal({
            slug: 'home-page',
            locale: 'en',
            data: {
                title: 'Home',
                heroSlides: heroSlidesEN as any,
                socialProof: socialProofEN as any,
            },
        });

        // --- Step 2: Seed Vietnamese Data (preserve IDs) ---
        const heroSlidesVI = [
            {
                id: enResult.heroSlides?.[0]?.id,
                type: 'image',
                imageUrl: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1920&q=80',
                title: 'Thẩm Mỹ Y Khoa & Trải Nghiệm Spa Cao Cấp',
                highlightText: 'Nơi công nghệ tiên tiến gặp gỡ sự chăm sóc tận tâm.',
                description: 'Trải nghiệm dịch vụ thẩm mỹ y khoa và spa tốt nhất.',
                primaryAction: { label: 'Khám Phá Dịch Vụ', type: 'link', url: '/services' },
                secondaryAction: { label: 'Đặt Lịch Ngay', type: 'booking', url: '#' },
            },
            {
                id: enResult.heroSlides?.[1]?.id,
                type: 'image',
                imageUrl: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=1920&q=80',
                title: 'Ưu Đãi Độc Quyền – Chi Nhánh Scarborough',
                highlightText: 'Giá thường $190 → Đặc biệt $149',
                description: 'Miễn phí cho 1 khách đi cùng. Mua 5 Tặng 1 | Mua 10 Tặng 3.',
                primaryAction: { label: 'Đặt Lịch Tại Scarborough', type: 'booking', url: '#' },
                secondaryAction: { label: 'Liên Hệ Ngay', type: 'link', url: '/contact' },
            },
            {
                id: enResult.heroSlides?.[2]?.id,
                type: 'image',
                imageUrl: 'https://images.unsplash.com/photo-1629904853716-600abd17529c?w=1920&q=80',
                title: 'Công Nghệ Chăm Sóc Da Tiên Tiến',
                highlightText: 'Liệu Pháp Được FDA Chứng Nhận',
                description: 'Pico Laser, HIFU, Thermage – nhập khẩu từ Mỹ và Hàn Quốc.',
                primaryAction: { label: 'Tìm Hiểu Thêm', type: 'link', url: '/services' },
                secondaryAction: { label: 'Đặt Lịch Tư Vấn', type: 'booking', url: '#' },
            },
        ];

        const socialProofVI = [
            { id: enResult.socialProof?.[0]?.id, value: '4.9', label: 'Đánh Giá Trung Bình', sublabel: 'Từ 2,847 đánh giá', icon: 'Star' },
            { id: enResult.socialProof?.[1]?.id, value: '10,000+', label: 'Khách Hàng Hài Lòng', sublabel: 'Tại 3 chi nhánh', icon: 'Users' },
            { id: enResult.socialProof?.[2]?.id, value: '98%', label: 'Tỷ Lệ Quay Lại', sublabel: 'Khách hàng trung thành', icon: 'BadgeCheck' },
        ];

        console.log('[Seed Home Slider] Updating VI locale...');
        await payload.updateGlobal({
            slug: 'home-page',
            locale: 'vi',
            data: {
                title: 'Trang Chủ',
                heroSlides: heroSlidesVI as any,
                socialProof: socialProofVI as any,
            },
        });

        console.log('[Seed Home Slider] ✅ Bilingual data seeded successfully!');

        return NextResponse.json({
            success: true,
            message: 'Home Slider seeded with bilingual content (EN/VI).',
            slidesCount: heroSlidesEN.length,
            socialProofCount: socialProofEN.length,
        });
    } catch (error: any) {
        console.error('[Seed Home Slider] ❌ Error:', error);
        return NextResponse.json({ success: false, error: error?.message }, { status: 500 });
    }
}
