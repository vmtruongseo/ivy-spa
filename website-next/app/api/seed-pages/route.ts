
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
            sanctuary: "## YOUR SANCTUARY\n\nTrusted by thousands of clients across Canada, IVY Beauty & Spa is more than a medispa—it is a sanctuary for restoration, balance, and confidence. Each space is thoughtfully designed to provide a calm, private, and professional environment.\n\nAt IVY, clients experience medical-grade treatments in a setting that feels welcoming and serene. Our goal is to ensure every visit brings not only aesthetic improvement, but also peace of mind and renewed energy."
        },
        brandStory: {
            heading: "BRAND STORY",
            subheading: "About IVY",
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
            title: "FACILITIES & LOCATIONS",
            description: "IVY Beauty & Spa operates three locations within the Greater Toronto Area (GTA), serving clients in Scarborough, North York, and Mississauga. Each location is equipped with modern medical aesthetic devices and professionally designed treatment rooms."
        },
        teamContent: [
            {
                role: "FOUNDER",
                name: "IVY NGUYỄN",
                bio: "Ivy Nguyễn is the Founder of IVY Beauty & Spa, established with the vision of creating a destination where medical aesthetics and holistic care coexist seamlessly. With a strong passion for skin health and aesthetic excellence, she prioritizes results, safety, and client trust.\n\nIvy Nguyễn is actively involved in shaping IVY’s philosophy, selecting technologies, and defining service standards. Every detail at IVY reflects her commitment to quality, refinement, and personalized client care."
            },
            {
                role: "MEDICAL DIRECTOR",
                name: "DR. JOHNNY NGUYỄN",
                bio: "Dr. Johnny Nguyễn serves as the Medical Director at IVY Beauty & Spa, overseeing all medical aesthetic protocols and clinical standards. With extensive medical training and aesthetic experience, he ensures that all treatments meet strict safety and regulatory requirements.\n\nHis role includes treatment oversight, protocol development, and clinical guidance, providing clients with confidence when choosing non-surgical medical aesthetic services at IVY."
            },
            {
                role: "MEDICAL ESTHETICIAN",
                name: "THANH PHAN",
                bio: "Thanh Phan is a highly experienced Medical Esthetician at IVY Beauty & Spa, with over 27 years of professional experience in beauty education and aesthetic training in Canada. Her extensive background spans medical-grade skincare, advanced treatment protocols, and professional training standards within the Canadian aesthetic industry.\n\nAt IVY Beauty & Spa, Thanh focuses on in-depth skin analysis and customized treatment plans that prioritize skin health, long-term improvement, and natural results. Her approach embodies IVY’s core values of professionalism, precision, and authenticity, delivering care that meets the highest Canadian medical aesthetic standards."
            },
            {
                role: "NURSE",
                name: "TIFFANY NGUYỄN",
                bio: "Tiffany Nguyễn is a Registered Nurse Injector at IVY Beauty & Spa and is directly responsible for performing injectable aesthetic treatments. With advanced training in medical aesthetics, she specializes in Botox, dermal fillers, biostimulators, PRP/PRF, and other non-surgical procedures.\n\nKnown for her meticulous technique and patient-centered approach, Tiffany focuses on achieving natural, balanced results while prioritizing safety and comfort. Her precision and professionalism have earned the trust of clients seeking refined and harmonious aesthetic outcomes."
            }
        ]
    },
    vi: {
        about: {
            heading: "Về IVY",
            subheading: "TRIẾT LÝ CỦA CHÚNG TÔI",
            description: `Tại IVY Beauty & Spa, chúng tôi kết hợp tinh hoa dưỡng da phương Đông với công nghệ điều trị tiên tiến nhất từ Bắc Mỹ, nhằm mang đến làn da khỏe đẹp với hiệu quả rõ rệt và bền vững. Mỗi liệu trình đều được dẫn dắt bởi kiến thức y khoa, kỹ thuật tiên tiến và sự thấu hiểu sâu sắc về sức khỏe làn da.\n\nVới nền tảng là sự tử tế, chính xác trong lâm sàng và niềm đam mê chân thành, IVY cam kết mang lại sự chăm sóc an toàn, hiệu quả và cá nhân hóa. Chúng tôi tin rằng vẻ đẹp thực sự bắt đầu từ chẩn đoán đúng đắn, kế hoạch điều trị chu đáo và sức khỏe làn da lâu dài.`,
            sanctuary: "## KHÔNG GIAN CỦA BẠN\n\nĐược tin tưởng bởi hàng ngàn khách hàng trên khắp Canada, IVY Beauty & Spa không chỉ là một medispa—đó là nơi trú ẩn để phục hồi, cân bằng và tìm lại sự tự tin. Mỗi không gian đều được thiết kế chu đáo để mang lại môi trường yên tĩnh, riêng tư và chuyên nghiệp.\n\nTại IVY, khách hàng trải nghiệm các liệu trình chuẩn y khoa trong một không gian mang lại cảm giác chào đón và thanh bình. Mục tiêu của chúng tôi là đảm bảo mỗi lần ghé thăm không chỉ mang lại cải thiện về thẩm mỹ mà còn là sự an tâm và năng lượng tươi mới."
        },
        brandStory: {
            heading: "CÂU CHUYỆN THƯƠNG HIỆU",
            subheading: "Về IVY",
            description: `Tại IVY Beauty & Spa, thẩm mỹ y khoa tiên tiến được kết hợp tinh tế với các liệu pháp spa toàn diện để mang lại hiệu quả rõ rệt, lâu dài.\n\nMọi liệu trình đều được dẫn dắt bởi chuyên môn, sự chăm sóc tận tâm và cam kết chân thành đối với sức khỏe của khách hàng.`,
            badge: "Khám Phá Triết Lý Của Chúng Tôi"
        },
        pillars: [
            {
                title: "ĐỘI NGŨ CHUYÊN GIA",
                description: "Đội ngũ chuyên gia và kỹ thuật viên tại IVY Beauty & Spa được tuyển chọn kỹ lưỡng và đào tạo bài bản để đáp ứng các tiêu chuẩn chuyên môn cao. Mỗi thành viên đều có nền tảng vững chắc về chăm sóc da, thẩm mỹ và an toàn y khoa.",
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
            title: "CƠ SỞ VẬT CHẤT & ĐỊA ĐIỂM",
            description: "IVY Beauty & Spa vận hành ba cơ sở tại Greater Toronto Area (GTA), phục vụ khách hàng tại Scarborough, North York và Mississauga. Mỗi cơ sở đều được trang bị thiết bị thẩm mỹ y khoa hiện đại và phòng điều trị chuyên nghiệp."
        },
        teamContent: [
            {
                role: "NHÀ SÁNG LẬP",
                name: "IVY NGUYỄN",
                bio: "Ivy Nguyễn là Nhà sáng lập của IVY Beauty & Spa, được thành lập với tầm nhìn tạo ra một điểm đến nơi thẩm mỹ y khoa và chăm sóc toàn diện cùng tồn tại hài hòa. Với niềm đam mê mãnh liệt về sức khỏe làn da và sự xuất sắc trong thẩm mỹ, cô ưu tiên kết quả, sự an toàn và niềm tin của khách hàng.\n\nIvy Nguyễn tích cực tham gia vào việc định hình triết lý của IVY, lựa chọn công nghệ và xác định các tiêu chuẩn dịch vụ. Mọi chi tiết tại IVY đều phản ánh cam kết của cô về chất lượng, sự tinh tế và sự chăm sóc khách hàng cá nhân hóa."
            },
            {
                role: "GIÁM ĐỐC Y KHOA",
                name: "BÁC SĨ JOHNNY NGUYỄN",
                bio: "Bác sĩ Johnny Nguyễn đảm nhiệm vai trò Giám đốc Y khoa tại IVY Beauty & Spa, giám sát tất cả các quy trình thẩm mỹ y khoa và tiêu chuẩn lâm sàng. Với kinh nghiệm y khoa và thẩm mỹ dày dặn, ông đảm bảo rằng tất cả các phương pháp điều trị đều đáp ứng các yêu cầu nghiêm ngặt về an toàn và quy định.\n\nVai trò của ông bao gồm giám sát điều trị, phát triển quy trình và hướng dẫn lâm sàng, mang lại sự tự tin cho khách hàng khi lựa chọn các dịch vụ thẩm mỹ y khoa không phẫu thuật tại IVY."
            },
            {
                role: "CHUYÊN VIÊN THẨM MỸ Y KHOA",
                name: "THANH PHAN",
                bio: "Thanh Phan là Chuyên viên Thẩm mỹ Y khoa giàu kinh nghiệm tại IVY Beauty & Spa, với hơn 27 năm kinh nghiệm chuyên môn trong đào tạo làm đẹp và thẩm mỹ tại Canada. Nền tảng sâu rộng của cô bao gồm chăm sóc da chuẩn y khoa, các quy trình điều trị tiên tiến và tiêu chuẩn đào tạo chuyên nghiệp trong ngành thẩm mỹ Canada.\n\nTại IVY Beauty & Spa, Thanh tập trung vào phân tích da chuyên sâu và các kế hoạch điều trị tùy chỉnh ưu tiên sức khỏe làn da, cải thiện lâu dài và kết quả tự nhiên. Phương pháp tiếp cận của cô thể hiện các giá trị cốt lõi của IVY về sự chuyên nghiệp, chính xác và chân thực."
            },
            {
                role: "Y TÁ",
                name: "TIFFANY NGUYỄN",
                bio: "Tiffany Nguyễn là Y tá Tiêm Thẩm mỹ (Registered Nurse Injector) tại IVY Beauty & Spa và trực tiếp chịu trách nhiệm thực hiện các phương pháp điều trị thẩm mỹ tiêm. Với sự đào tạo nâng cao về thẩm mỹ y khoa, cô chuyên về Botox, chất làm đầy, chất kích thích sinh học, PRP/PRF và các thủ thuật không phẫu thuật khác.\n\nNổi tiếng với kỹ thuật tỉ mỉ và phương pháp tiếp cận lấy bệnh nhân làm trung tâm, Tiffany tập trung vào việc đạt được kết quả tự nhiên, cân đối trong khi ưu tiên sự an toàn và thoải mái."
            }
        ]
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

            const teamContentChildren: any[] = [
                {
                    type: 'heading',
                    tag: 'h2',
                    children: [{ type: 'text', text: locale === 'vi' ? 'Đội Ngũ Chuyên Gia' : 'The IVY Expert Team' }]
                }
            ];

            if ((data as any).teamContent) {
                (data as any).teamContent.forEach((member: any) => {
                    teamContentChildren.push({
                        type: 'heading',
                        tag: 'h3',
                        children: [{ type: 'text', text: `${member.role} – ${member.name}` }]
                    });
                    teamContentChildren.push({
                        type: 'paragraph',
                        children: [{ type: 'text', text: member.bio }]
                    });
                    teamContentChildren.push({
                        type: 'text',
                        text: ' ' // Spacer
                    });
                });
            }

            const aboutLayout = [
                {
                    blockType: 'aboutIntro',
                    heading: data.about.heading,
                    subheading: data.about.subheading,
                    description: data.about.description + "\n\n" + data.about.sanctuary,
                    pillars: data.pillars,
                    stats: []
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
                            children: teamContentChildren,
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
