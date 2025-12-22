import { getPayloadClient } from '../lib/payload';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config({
    path: path.resolve(process.cwd(), '.env.local')
});

async function debugHomeSlider() {
    const payload = await getPayloadClient();

    try {
        const homePage = await payload.findGlobal({
            slug: 'home-page',
            depth: 2,
        });

        console.log('Home Page Data Found');
        const slides = homePage.heroSlides || [];

        console.log(`Found ${slides.length} slides`);

        slides.forEach((slide: any, index: number) => {
            console.log(`\n--- Slide ${index + 1} (${slide.type}) ---`);
            if (slide.type === 'video') {
                console.log('Raw Video Data:', JSON.stringify({
                    video: slide.video,
                    videoUrl: slide.videoUrl,
                    externalVideoUrl: slide.externalVideoUrl,
                    id: slide.id
                }, null, 2));
            } else {
                console.log('Image Slide');
            }
        });

    } catch (error) {
        console.error('Error fetching home page:', error);
    }

    process.exit(0);
}

debugHomeSlider();
