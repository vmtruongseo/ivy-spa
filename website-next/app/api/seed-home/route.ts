
import { NextResponse } from 'next/server';
import { getPayload } from 'payload';
import config from '@payload-config';
import path from 'path';
import fs from 'fs';
import os from 'os';

// --- DATA CONSTANTS ---

const DEFAULT_SLIDES = [
    {
        id: 1,
        type: 'image',
        src: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1920&q=80',
        alt: 'IVY Beauty & Spa - Medical Aesthetics & Premium Spa',
        title: 'Medical Aesthetics',
        highlightText: '& Premium Spa Experience',
        description: 'Where advanced technology meets personalized care.',
        primaryAction: {
            label: 'Explore Services',
            type: 'link',
            url: '/services'
        },
        secondaryAction: {
            label: 'Book Now',
            type: 'booking',
        }
    },
    {
        id: 2,
        type: 'image',
        src: 'https://images.unsplash.com/photo-1600334089648-b0d9d3028eb2?w=1920&q=80',
        alt: 'Scarborough Branch Exclusive Offers',
        title: 'Exclusive Offers',
        highlightText: 'Scarborough Branch Only',
        description: 'Special $149 (Reg $190). Bring 1 guest Free ($190/2 ppl). Buy 5 Get 1 Free.',
        primaryAction: {
            label: 'Book at Scarborough',
            type: 'booking',
        },
        secondaryAction: {
            label: 'Contact Us',
            type: 'link',
            url: '/contact'
        }
    },
    {
        id: 3,
        type: 'image',
        src: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=1920&q=80',
        alt: 'XERF Skin Lifting Technology',
        title: 'XERF Skin Lifting',
        highlightText: 'Future of Rejuvenation',
        description: 'Harnessing SOFT™ technology by Cynosure Lutronic. Rebuilds collagen and elastin from within for natural lifting.',
        primaryAction: {
            label: 'Learn More',
            type: 'link',
            url: '/services'
        },
        secondaryAction: {
            label: 'Book Consultation',
            type: 'booking',
        }
    },
    {
        id: 4,
        type: 'image',
        src: 'https://images.unsplash.com/photo-1629904853716-600abd17529c?w=1920&q=80',
        alt: 'Our Team of Medical Professionals',
        title: 'Our Professionals',
        highlightText: 'Expert Care & Safety',
        description: 'A team of carefully selected, rigorously trained professionals ensuring optimal results and medical safety standards.',
        primaryAction: {
            label: 'Meet the Team',
            type: 'link',
            url: '/about'
        },
        secondaryAction: {
            label: 'Book Appointment',
            type: 'booking',
        }
    }
];

const DEFAULT_FAQS = [
    {
        id: "1",
        question: "Dịch vụ tại IVY có an toàn không?",
        answer: "Tại IVY Beauty & Spa, an toàn của khách hàng luôn là ưu tiên hàng đầu. Chúng tôi cam kết: Quy trình đạt chuẩn y tế, Đội ngũ chuyên môn cao, Máy móc chính hãng, Sản phẩm có nguồn gốc. Hơn 10,000+ khách hàng đã tin tưởng và hài lòng với dịch vụ của chúng tôi.",
        category: "general"
    },
    {
        id: "2",
        question: "Thời gian thực hiện một liệu trình là bao lâu?",
        answer: "Thời gian thực hiện tùy thuộc vào từng loại dịch vụ: Chăm sóc da mặt (60-90 phút), Điều trị da (45-60 phút), Phun xăm thẩm mỹ (90-120 phút), Nối mi (90-150 phút). Chuyên gia sẽ tư vấn chi tiết lộ trình phù hợp với tình trạng da của bạn khi đến IVY.",
        category: "services"
    },
    {
        id: "3",
        question: "Chi phí dịch vụ tại IVY như thế nào?",
        answer: "Giá dịch vụ tại IVY được niêm yết công khai, minh bạch. Chăm sóc da cơ bản từ 300k, Điều trị chuyên sâu từ 800k. Ưu đãi đặc biệt giảm 10-15% khi đăng ký combo. Liên hệ 090 123 4567 để biết thêm chi tiết.",
        category: "payment"
    },
    {
        id: "4",
        question: "Làm thế nào để đặt lịch hẹn tại IVY?",
        answer: "IVY cung cấp 4 cách đặt lịch tiện lợi: Đặt lịch online trên website, Gọi điện trực tiếp hotline 090 123 4567, Nhắn tin qua Fanpage/Zalo, hoặc Đến trực tiếp tại 3 chi nhánh.",
        category: "booking"
    },
    {
        id: "5",
        question: "Sau khi làm dịch vụ có cần kiêng gì không?",
        answer: "Tùy vào từng dịch vụ sẽ có chế độ chăm sóc khác nhau. Với chăm sóc da: tránh nước 4-6h, dùng kem chống nắng. Với phun xăm: kiêng nước 7 ngày, kiêng đồ cay/hải sản. Chuyên gia sẽ tư vấn chi tiết sau liệu trình.",
        category: "aftercare"
    },
    {
        id: "6",
        question: "IVY có chính sách bảo hành dịch vụ không?",
        answer: "IVY cam kết chính sách bảo hành và chăm sóc sau dịch vụ. Phun xăm bảo hành 1 năm. Nối mi bảo hành 7 ngày. Nếu không hài lòng, IVY sẽ làm lại hoặc hoàn tiền 100%.",
        category: "general"
    },
];

const DEFAULT_STATS = [
    {
        value: "4.9",
        label: "Đánh giá trung bình",
        sublabel: "Từ 2,847 đánh giá",
        icon: "Star"
    },
    {
        value: "10,000+",
        label: "Khách hàng hài lòng",
        sublabel: "Tại 3 chi nhánh",
        icon: "Users"
    },
    {
        value: "98%",
        label: "Tỷ lệ quay lại",
        sublabel: "Khách hàng trung thành",
        icon: "BadgeCheck"
    }
];

const DEFAULT_FEATURES = [
    {
        icon: "ShieldCheck",
        title: "Chuẩn Y Khoa",
        description: "Quy trình đạt chuẩn y tế quốc tế, được kiểm định nghiêm ngặt. Đội ngũ bác sĩ & chuyên gia giàu kinh nghiệm với hơn 10 năm trong ngành thẩm mỹ.",
        list: [
            { text: "Bác sĩ chuyên khoa" },
            { text: "Quy trình chuẩn y tế" },
            { text: "Giấy phép hành nghề" },
        ],
        isPrimary: false
    },
    {
        icon: "Users",
        title: "Đội Ngũ Chuyên Gia",
        description: "20+ chuyên gia được đào tạo bài bản tại Hàn Quốc, Thái Lan. Tay nghề vững vàng, tận tâm, luôn cập nhật xu hướng làm đẹp mới nhất.",
        list: [
            { text: "Đào tạo quốc tế" },
            { text: "Tay nghề cao" },
            { text: "Tư vấn tận tâm" },
        ],
        isPrimary: true,
        badge: "Điểm Mạnh"
    },
    {
        icon: "Microscope",
        title: "Công Nghệ Tiên Tiến",
        description: "Máy móc hiện đại nhập khẩu chính hãng từ Mỹ, Hàn Quốc. Pico Laser, HIFU, Thermage đảm bảo hiệu quả tối ưu và an toàn tuyệt đối.",
        list: [
            { text: "Công nghệ mới nhất" },
            { text: "Nhập khẩu chính hãng" },
            { text: "An toàn tuyệt đối" },
        ],
        isPrimary: false
    },
];

// --- HELPER FUNCTIONS ---

const createLexicalParagraph = (text: string) => {
    return {
        root: {
            type: "root",
            children: [
                {
                    type: "paragraph",
                    children: [
                        {
                            type: "text",
                            detail: 0,
                            format: 0,
                            mode: "normal",
                            style: "",
                            text: text,
                            version: 1
                        }
                    ],
                    direction: "ltr" as "ltr",
                    format: "" as "",
                    indent: 0,
                    textFormat: 0,
                    version: 1
                }
            ],
            direction: "ltr" as "ltr",
            format: "" as "",
            indent: 0,
            version: 1
        }
    };
};

async function downloadImage(url: string, filepath: string) {
    const response = await fetch(url);
    const buffer = await response.arrayBuffer();
    fs.writeFileSync(filepath, Buffer.from(buffer));
}

// --- API ROUTE ---

export async function GET() {
    const logs: string[] = [];
    try {
        const payload = await getPayload({ config });
        logs.push('🌱 Starting seed...');

        // 1. Seed FAQs
        logs.push('📝 Seeding FAQs...');
        const faqIds: any[] = [];

        for (const faq of DEFAULT_FAQS) {
            const existing = await payload.find({
                collection: 'faqs',
                where: {
                    question: { equals: faq.question }
                }
            });

            if (existing.docs.length > 0) {
                logs.push(`  - FAQ "${faq.question}" already exists. Skipping.`);
                faqIds.push(existing.docs[0].id);
                continue;
            }

            const createdFaq = await payload.create({
                collection: 'faqs',
                data: {
                    question: faq.question,
                    answer: createLexicalParagraph(faq.answer),
                    category: faq.category as any,
                    order: parseInt(faq.id),
                },
            });
            logs.push(`  + Created FAQ: ${faq.question}`);
            faqIds.push(createdFaq.id);
        }

        // 2. Seed Hero Slides (Media Uploads)
        logs.push('🖼️  Seeding Hero Slides...');
        const heroSlidesData: any[] = [];

        for (const slide of DEFAULT_SLIDES) {
            let mediaId: any = null;

            if (slide.type === 'image' && slide.src.startsWith('http')) {
                // Download external image
                const filename = `hero-slide-${slide.id}.jpg`;
                const tempPath = path.join(os.tmpdir(), filename);

                try {
                    await downloadImage(slide.src, tempPath);

                    // Check if file exists (sanity check)
                    if (fs.existsSync(tempPath)) {
                        // Upload to Payload
                        const media = await payload.create({
                            collection: 'media',
                            data: {
                                alt: slide.alt,
                            },
                            filePath: tempPath,
                        });

                        mediaId = media.id;
                        logs.push(`  + Uploaded image for slide ${slide.id}`);

                        // Clean up temp file
                        fs.unlinkSync(tempPath);
                    } else {
                        logs.push(`  ! Failed to save temp image for slide ${slide.id}`);
                    }

                } catch (e) {
                    logs.push(`  ! Failed to upload image for slide ${slide.id}: ${String(e)}`);
                }
            }

            heroSlidesData.push({
                type: slide.type,
                image: mediaId, // Only if type is image and upload succeeded
                imageUrl: !mediaId && slide.type === 'image' ? slide.src : undefined, // Fallback to URL if upload failed
                videoUrl: slide.type === 'video' ? slide.src : undefined,
                title: slide.title,
                highlightText: slide.highlightText,
                description: slide.description,
                primaryAction: slide.primaryAction,
                secondaryAction: slide.secondaryAction,
            });
        }

        // 3. Update HomePage Global
        logs.push('🏠 Updating HomePage Global...');

        await payload.updateGlobal({
            slug: 'home-page',
            data: {
                heroSlides: heroSlidesData as any,
                coreValues: DEFAULT_FEATURES as any,
                socialProof: DEFAULT_STATS as any,
                faqs: faqIds,
            },
        });

        // 4. Update 'home' Page (Block-based)
        logs.push('📄 Updating Home Page Blocks...');
        try {
            const homePages = await payload.find({
                collection: 'pages',
                where: { slug: { equals: 'home' } },
                limit: 1,
            });

            if (homePages.docs.length > 0) {
                const homePage = homePages.docs[0];
                const layout = homePage.layout || [];

                // Find Hero Slider Block
                const heroBlockIndex = layout.findIndex((block: any) => block.blockType === 'heroSlider');

                if (heroBlockIndex > -1) {
                    // Update existing block
                    layout[heroBlockIndex] = {
                        ...layout[heroBlockIndex],
                        slides: heroSlidesData.map(slide => ({
                            type: slide.type as "image" | "video",
                            image: slide.image,
                            imageUrl: slide.imageUrl, // Now supported in Block
                            videoUrl: slide.videoUrl,
                            title: slide.title,
                            highlightText: slide.highlightText,
                            description: slide.description,
                            primaryAction: slide.primaryAction ? {
                                ...slide.primaryAction,
                                type: slide.primaryAction.type as "booking" | "link"
                            } : undefined,
                            secondaryAction: slide.secondaryAction ? {
                                ...slide.secondaryAction,
                                type: slide.secondaryAction.type as "booking" | "link"
                            } : undefined,
                            // Add required badges field for block
                            badges: [
                                { label: 'Trusted', icon: 'shield', gold: true },
                                { label: 'Top Rated', icon: 'star', gold: true }
                            ]
                        }))
                    } as any;
                    logs.push('  + Updated existing HeroSlider block in Page layout');
                } else {
                    // Add new block if not found (prepend)
                    layout.unshift({
                        blockType: 'heroSlider',
                        slides: heroSlidesData.map(slide => ({
                            type: slide.type as "image" | "video",
                            image: slide.image,
                            imageUrl: slide.imageUrl,
                            videoUrl: slide.videoUrl,
                            title: slide.title,
                            highlightText: slide.highlightText,
                            description: slide.description,
                            primaryAction: slide.primaryAction ? {
                                ...slide.primaryAction,
                                type: slide.primaryAction.type as "booking" | "link"
                            } : undefined,
                            secondaryAction: slide.secondaryAction ? {
                                ...slide.secondaryAction,
                                type: slide.secondaryAction.type as "booking" | "link"
                            } : undefined,
                            badges: [
                                { label: 'Trusted', icon: 'shield', gold: true },
                                { label: 'Top Rated', icon: 'star', gold: true }
                            ]
                        }))
                    });
                    logs.push('  + Added new HeroSlider block to Page layout');
                }

                await payload.update({
                    collection: 'pages',
                    id: homePage.id,
                    data: {
                        layout: layout
                    }
                });
                logs.push(`  + Successfully updated 'home' Page (ID: ${homePage.id})`);
            } else {
                logs.push('  ! Home Page document not found. Skipping Block update.');
            }

        } catch (error) {
            logs.push(`  ! Failed to update Home Page Blocks: ${String(error)}`);
        }

        logs.push('✅ Seed completed successfully!');
        return NextResponse.json({ success: true, logs });

    } catch (error) {
        console.error('Home Seed Error', error);
        return NextResponse.json({ success: false, error: String(error), logs }, { status: 500 });
    }
}
