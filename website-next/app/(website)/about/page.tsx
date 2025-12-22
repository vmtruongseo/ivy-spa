import React from 'react';
import { Metadata } from 'next';
import { getPayloadClient } from '@/lib/payload';
import { RenderBlocks } from '@/modules/content/components/RenderBlocks';

export const metadata: Metadata = {
    title: 'Về Chúng Tôi | IVY Beauty & Spa',
    description: 'Khám phá câu chuyện thương hiệu, đội ngũ chuyên gia và cơ sở vật chất đẳng cấp 5 sao tại IVY Beauty & Spa.',
};

export default async function AboutPage() {
    const payload = await getPayloadClient();

    // Try to fetch the dynamic 'about' page content
    const { docs } = await payload.find({
        collection: 'pages',
        where: {
            slug: {
                equals: 'about',
            },
        },
        locale: 'vi',
    });

    const page = docs[0];

    // Define the complete layout matching original HTML
    const defaultLayout = [
        {
            blockType: 'promotions',
            layout: 'carousel',
            title: 'Ưu Đãi Mới Nhất'
        },
        { blockType: 'aboutIntro' },
        { blockType: 'timeline' },
        {
            blockType: 'team',
            enableFounderSpotlight: true,
            enableDirectorGrid: true,
            title: 'Đội Ngũ Chuyên Gia',
            subtitle: 'Gặp Gỡ'
        },
        { blockType: 'facilities', title: 'Cơ Sở Đẳng Cấp Của IVY' },
        { blockType: 'awards', title: 'Được Tin Tưởng & Chứng Nhận' },
        { blockType: 'contactSection' },
        {
            blockType: 'cta',
            heading: 'Sẵn Sàng Thay Đổi?',
            subheading: 'Liên hệ ngay để được tư vấn miễn phí',
            buttonText: 'Gọi Hotline Ngay',
            buttonLink: 'tel:905-232-7899'
        }
    ];

    // If page exists and has a substantial layout (more than just intro), use it. 
    // Otherwise, use our complete default layout to ensure all new blocks appear.
    // We check for length > 2 because a partial existing draft might only have the intro.
    let layoutToRender: any[] = (page && page.layout && page.layout.length > 2)
        ? page.layout
        : defaultLayout;

    // Ensure facilities block is present corresponding to user request


    return (
        <main className="min-h-screen bg-white pt-20">
            <RenderBlocks layout={layoutToRender as any[]} />
        </main>
    );
}
