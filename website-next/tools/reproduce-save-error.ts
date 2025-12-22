
import { getPayloadClient } from '../src/lib/payload';
import config from '../payload.config';

async function reproduce() {
    const payload = await getPayloadClient();
    const pageId = '693874243333b33103d2de4d';

    console.log('Attempting to update page:', pageId);

    try {
        const result = await payload.update({
            collection: 'pages',
            id: pageId,
            data: {
                title: "Liên Hệ",
                slug: "contact",
                layout: [
                    {
                        blockType: "contactHero",
                        heading: "Chúng Tôi Luôn Sẵn Sàng Lắng Nghe Bạn",
                        subheading: "Đội ngũ tư vấn viên chuyên nghiệp của IVY sẽ hỗ trợ bạn 24/7.",
                        hotline: "905-232-7899",
                        email: "IvyBeautyAndSpa@gmail.com",
                        facebook: "ivybeautyspainc",
                    },
                    {
                        blockType: "section",
                        // title: "New Section", // REMOVED: Invalid field for SectionBlock
                        settings: {
                            backgroundColor: "transparent",
                        },
                        layout: "2",
                        columns: [
                            {
                                content: [
                                    {
                                        blockType: "contactForm",
                                        heading: "Contact Form",
                                        subheading: "Get in touch"
                                    }
                                ]
                            },
                            {
                                content: [
                                    {
                                        blockType: "contactLocations",
                                        locations: []
                                    }
                                ]
                            }
                        ]
                    },
                    {
                        blockType: "contactMap",
                        heading: "Contact Map"
                    },
                    {
                        blockType: "contactAlternative",
                        heading: "Other Ways to Contact",
                        subheading: "Reach out to us..."
                    }
                ],
                settings: {
                    hideHeader: false,
                    hideFooter: false,
                    fullWidth: false,
                    showBreadcrumbs: true
                }
            } as any // Cast to any to bypass strict static type checks during repro
        });
        console.log('Update success:', result.id);
    } catch (error: any) {
        console.error('Update failed:', error);
        if (error.data) console.error('Error data:', JSON.stringify(error.data, null, 2));
    }
    process.exit(0);
}

reproduce();
