
import { NextResponse } from 'next/server';
import { getPayload } from 'payload';
import config from '@payload-config';
import path from 'path';
import fs from 'fs';
import os from 'os';

// --- DATA ---

// --- DATA ---

const CONTENT = {
    en: {
        about: {
            heading: "About IVY",
            subheading: "OUR PHILOSOPHY",
            description: `At IVY Beauty & Spa, we harmonize time-honored Asian skincare rituals with cutting-edge North American aesthetic technologies to deliver visible, long-lasting results. Every treatment is guided by medical knowledge, advanced techniques, and a deep understanding of skin health.\n\nRooted in kindness, clinical precision, and genuine passion, IVY is committed to providing safe, effective, and personalized care. We believe that true beauty begins with proper diagnosis, thoughtful treatment planning, and long-term skin wellness.`,
            sanctuary: "Trusted by thousands of clients across Canada, IVY Beauty & Spa is more than a medispa—it is a sanctuary for restoration, balance, and confidence. Each space is thoughtfully designed to provide a calm, private, and professional environment."
        },
        brandStory: {
            heading: "BRAND STORY",
            subheading: "About IVY", // Context from UI usually
            description: `At IVY Beauty & Spa, advanced medical aesthetics are thoughtfully combined with holistic spa rituals to deliver visible, lasting results.\n\nEvery treatment is guided by professional expertise, personalized care, and a genuine commitment to client wellbeing.`,
            badge: "Discover Our Philosophy"
        },
        pillars: [
            {
                title: "OUR TEAM OF PROFESSIONALS",
                description: "The team of professionals and technicians at IVY Beauty & Spa is carefully selected and rigorously trained to meet high professional standards. Each team member possesses a strong foundation in skincare, aesthetics, and medical safety.",
                icon: "users"
            },
            {
                title: "PROFESSIONAL TRAINING",
                description: "All technicians at IVY undergo regular training programs focused on treatment techniques, advanced technologies, and safety protocols. Our procedures are developed with a medical-oriented approach.",
                icon: "book"
            },
            {
                title: "PERSONALIZED CARE",
                description: "At IVY, technicians play a key role in personalizing each treatment based on the client’s skin condition and individual needs. From facial treatments to relaxing head spa services, every step is carried out with care.",
                icon: "heart"
            }
        ],
        facilities: {
            title: "Facilities & Locations",
            description: "IVY Beauty & Spa operates three locations within the Greater Toronto Area (GTA), serving clients in Scarborough, North York, and Mississauga. Each location is equipped with modern medical aesthetic devices and professionally designed treatment rooms."
        }
    },
    vi: {
        about: {
            heading: "IVY Beauty & Spa\nĐiểm Đến Thẩm Mỹ Y Khoa Hàng Đầu",
            subheading: "Về Chúng Tôi",
            description: `Tại IVY Beauty & Spa, chúng tôi kết hợp tinh hoa dưỡng da phương Đông với công nghệ điều trị tiên tiến nhất từ Bắc Mỹ, nhằm mang đến làn da khỏe đẹp với hiệu quả rõ rệt và bền vững.\n\nMỗi liệu trình tại IVY là sự kết tinh giữa <strong>chuyên môn vững vàng</strong>, <strong>sự tận tâm</strong> và <strong>tinh thần tỉ mỉ</strong> - những giá trị mà chúng tôi gìn giữ trong từng bước chăm sóc làn da của khách hàng.`,
            sanctuary: "Với sự tin yêu của hàng ngàn khách hàng, IVY không chỉ là một medispa - mà còn là nơi bạn tìm thấy sự an tâm, tái sinh và vẻ đẹp hoàn toàn tự tin từ chính làn da của mình."
        },
        brandStory: {
            heading: "Câu Chuyện Thương Hiệu",
            subheading: "Về Chúng Tôi",
            description: `Tại IVY Beauty & Spa, thẩm mỹ y khoa tiên tiến được kết hợp tinh tế với các liệu pháp spa toàn diện để mang lại hiệu quả rõ rệt và bền vững.\n\nMọi liệu trình đều được dẫn dắt bởi chuyên môn, sự chăm sóc tận tâm và cam kết chân thành đối với sức khỏe của khách hàng.`,
            badge: "Khám Phá Triết Lý IVY"
        },
        pillars: [
            {
                title: "ĐỘI NGŨ CHUYÊN GIA",
                description: "Đội ngũ chuyên gia và kỹ thuật viên tại IVY Beauty & Spa được tuyển chọn kỹ lưỡng và đào tạo bài bản để đáp ứng các tiêu chuẩn chuyên môn cao. Mỗi thành viên đều có nền tảng vững chắc về chăm sóc da và thẩm mỹ y khoa.",
                icon: "users"
            },
            {
                title: "ĐÀO TẠO CHUYÊN NGHIỆP",
                description: "Tất cả kỹ thuật viên tại IVY đều trải qua các chương trình đào tạo thường xuyên về kỹ thuật điều trị, công nghệ tiên tiến và quy trình an toàn. Các quy trình của chúng tôi được phát triển theo hướng y khoa.",
                icon: "book"
            },
            {
                title: "CHĂM SÓC CÁ NHÂN HÓA",
                description: "Tại IVY, kỹ thuật viên đóng vai trò then chốt trong việc cá nhân hóa từng liệu trình dựa trên tình trạng da và nhu cầu riêng của khách hàng. Từ điều trị da mặt đến spa thư giãn, mọi bước đều được thực hiện tỉ mỉ.",
                icon: "heart"
            }
        ],
        facilities: {
            title: "Cơ Sở Vật Chất & Địa Điểm",
            description: "IVY Beauty & Spa vận hành ba cơ sở tại Greater Toronto Area (GTA), phục vụ khách hàng tại Scarborough, North York và Mississauga. Mỗi cơ sở đều được trang bị thiết bị thẩm mỹ y khoa hiện đại và phòng điều trị chuyên nghiệp."
        }
    }
};

const GALLERY_ITEMS = [
    {
        title: "Facial & Skin Treatments",
        description: "Customized facials and medical-grade skin treatments designed to restore balance, hydration, and healthy radiance.",
        category: "Facial",
        beforeImage: "/public/assets/images/services/medical-skin/12.jpg",
        afterImage: "/public/assets/images/services/medical-skin/13.jpg"
    },
    {
        title: "Skin Conditions & Pigmentation",
        description: "Targeted solutions for acne, acne scars, melasma, freckles, and uneven skin tone using clinically guided protocols.",
        category: "Skin",
        beforeImage: "/public/assets/images/services/medical-skin/18.jpg",
        afterImage: "/public/assets/images/services/medical-skin/19.jpg"
    },
    {
        title: "Medical Aesthetic Injectables",
        description: "Non-surgical aesthetic treatments including Botox, dermal fillers, biostimulators, PRP/PRF, and fat-dissolving injections.",
        category: "Injectables",
        beforeImage: "/public/assets/images/services/medical-aesthetics/10.jpg",
        afterImage: "/public/assets/images/services/medical-aesthetics/11.jpg"
    },
    {
        title: "Advanced Technology Treatments",
        description: "Technology-driven skin lifting and rejuvenation solutions, including XERF and advanced RF-based systems.",
        category: "Advanced",
        beforeImage: "/public/assets/images/services/advanced-treatment/20.jpg",
        afterImage: "/public/assets/images/services/advanced-treatment/21.jpg"
    },
    {
        title: "Body Treatments",
        description: "Body-focused treatments for exfoliation, brightening, texture improvement, and body contouring.",
        category: "Body",
        beforeImage: "/public/assets/images/services/anti-aging/16.jpg",
        afterImage: "/public/assets/images/services/anti-aging/17.jpg"
    }
];

// --- HELPERS ---

// (Deprecated) downloadImage helper not used for local files
async function downloadImage(url: string, filepath: string) {
    // ... kept for compatibility or unused
    return false;
}


// --- API ---

export async function GET() {
    const logs: string[] = [];
    try {
        const payload = await getPayload({ config });
        logs.push('🌱 Starting Page Content Seed...');

        // 0. Pre-fetch dependencies
        logs.push('🔍 Fetching dependencies...');
        const services = await payload.find({
            collection: 'services',
            limit: 1, // Just need one valid service for relation
        });
        const defaultServiceId = services.docs.length > 0 ? services.docs[0].id : null;

        if (!defaultServiceId) {
            logs.push('  ! Warning: No services found. Galleries might fail validation.');
        }

        // 1. Seed Galleries
        logs.push('🖼️  Seeding Galleries...');
        const galleryIds: any[] = [];

        for (const item of GALLERY_ITEMS) {
            const existing = await payload.find({
                collection: 'galleries',
                where: { title: { equals: item.title } },
                limit: 1
            });

            let galleryId;

            if (existing.docs.length > 0) {
                galleryId = existing.docs[0].id;
                logs.push(`  - Gallery "${item.title}" exists. Skipping/Updating...`);
            } else {
                const uploadMedia = async (relPath: string, alt: string) => {
                    const absPath = path.join(process.cwd(), relPath);
                    if (!fs.existsSync(absPath)) {
                        logs.push(`  ! Image not found at ${absPath}, using placeholder...`);
                        return null;
                    }
                    const media = await payload.create({
                        collection: 'media',
                        data: { alt: alt },
                        filePath: absPath,
                    });
                    return media.id;
                };

                const beforeMediaId = await uploadMedia(item.beforeImage, item.title + " Before");
                const afterMediaId = await uploadMedia(item.afterImage, item.title + " After");

                if (beforeMediaId && afterMediaId && defaultServiceId) {
                    const gallery = await payload.create({
                        collection: 'galleries',
                        data: {
                            title: item.title,
                            description: item.description,
                            service: defaultServiceId,
                            beforeImage: beforeMediaId,
                            afterImage: afterMediaId,
                        }
                    });
                    galleryId = gallery.id;
                    logs.push(`  + Created Gallery: ${item.title}`);
                } else {
                    logs.push(`  ! Skipped Gallery "${item.title}" due to missing images or service.`);
                }
            }
            if (galleryId) galleryIds.push(galleryId);
        }

        // 2. Seed Pages (Bilingual)
        const locales = ['en', 'vi'] as const;

        for (const locale of locales) {
            logs.push(`📄 Seeding Pages for locale: ${locale.toUpperCase()}...`);
            const data = CONTENT[locale];

            // 2a. Seed About Page
            const aboutPages = await payload.find({
                collection: 'pages',
                where: { slug: { equals: 'about' } },
                limit: 1
            });

            const aboutLayout = [
                {
                    blockType: 'aboutIntro',
                    heading: data.about.heading,
                    subheading: data.about.subheading,
                    description: data.about.description + "\n\n" + data.about.sanctuary,
                    pillars: data.pillars,
                    stats: [] // Using Pillars from MD now
                },
                {
                    blockType: 'facilities',
                    title: data.facilities.title,
                    description: data.facilities.description,
                },
                {
                    blockType: 'content',
                    content: {
                        root: {
                            type: 'root',
                            children: [
                                {
                                    type: 'heading',
                                    tag: 'h2',
                                    children: [{ type: 'text', text: locale === 'vi' ? 'Đội Ngũ Của Chúng Tôi' : 'Our Team' }]
                                },
                                {
                                    type: 'paragraph',
                                    children: [{ type: 'text', text: locale === 'vi' ? 'Gặp gỡ đội ngũ chuyên gia tận tâm (Nội dung sắp cập nhật - Chờ Collection Staff).' : 'Meet our dedicated team of experts (Content coming soon - Pending Staff Collection).' }]
                                }
                            ],
                            direction: 'ltr',
                            format: '',
                            indent: 0,
                            version: 1
                        }
                    }
                }
            ];

            if (aboutPages.docs.length > 0) {
                await payload.update({
                    collection: 'pages',
                    id: aboutPages.docs[0].id,
                    data: { layout: aboutLayout as any },
                    locale: locale
                });
                logs.push(`  + Updated "About" Page (${locale}).`);
            } else {
                if (locale === 'en') { // Only create content on 'en' pass, update on 'vi' (or create if missing)
                    await payload.create({
                        collection: 'pages',
                        data: {
                            title: 'About Us',
                            slug: 'about',
                            layout: aboutLayout as any
                        },
                        locale: 'en'
                    });
                    logs.push(`  + Created "About" Page (Base EN).`);
                } else {
                    // Update the just-created page in VI
                    const newAbout = await payload.find({ collection: 'pages', where: { slug: { equals: 'about' } }, limit: 1 });
                    if (newAbout.docs.length > 0) {
                        await payload.update({
                            collection: 'pages',
                            id: newAbout.docs[0].id,
                            data: { layout: aboutLayout as any },
                            locale: 'vi'
                        });
                        logs.push(`  + Updated "About" Page (VI).`);
                    }
                }
            }

            // 2b. Update Home Page
            const homePages = await payload.find({
                collection: 'pages',
                where: { slug: { equals: 'home' } },
                limit: 1
            });

            if (homePages.docs.length > 0) {
                const homePage = homePages.docs[0];
                // Note: We need to respect existing layout structure but update specific blocks.
                // However, 'layout' is a localized array. We must set the ENTIRE array for that locale.
                // Fetch the CURRENT layout for this locale to preserve other blocks if possible?
                // The seed script usually overwrites or ensures specific structure.
                // For 'home', we largely want to update the Brand Story.

                // Fetch fresh to get current locale data if we want to patch
                const currentHome = await payload.findByID({
                    collection: 'pages',
                    id: homePage.id,
                    locale: locale
                }) as any;

                let layout = currentHome.layout || [];

                const aboutBlockData = {
                    blockType: 'aboutIntro',
                    heading: data.brandStory.heading,
                    subheading: data.brandStory.subheading,
                    description: data.brandStory.description,
                    pillars: data.pillars,
                    stats: []
                };

                const aboutIndex = layout.findIndex((b: any) => b.blockType === 'aboutIntro');

                if (aboutIndex > -1) {
                    layout[aboutIndex] = { ...layout[aboutIndex], ...aboutBlockData };
                } else {
                    layout.splice(1, 0, aboutBlockData);
                }

                await payload.update({
                    collection: 'pages',
                    id: homePage.id,
                    data: { layout: layout },
                    locale: locale
                });
                logs.push(`  + Updated "Home" Page (${locale}).`);
            }
        }

        // 3. Fallback: Also update HomePage Global (Legacy/Fallback Mode)
        // This ensures the content appears even if the site is not using the Pages collection yet.
        try {
            const globalHome = await payload.findGlobal({ slug: 'home-page' });
            if (globalHome) {
                await payload.updateGlobal({
                    slug: 'home-page',
                    data: {
                        aboutSection: {
                            ...((globalHome as any).aboutSection || {}),
                            title: CONTENT.en.brandStory.heading, // "About IVY"
                            description1: CONTENT.en.brandStory.description,
                        }
                    }
                });
                logs.push('  + Updated HomePage Global (Fallback) with Brand Story text.');
            }
        } catch (error) {
            logs.push('  ! Failed to update HomePage Global: ' + (error as Error).message);
        }

        logs.push('✅ Pages Seed completed!');
        return NextResponse.json({ success: true, logs });

    } catch (error) {
        console.error('Pages Seed Error', error);
        return NextResponse.json({ success: false, error: String(error), logs }, { status: 500 });
    }
}
