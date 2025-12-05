import { getPayloadClient } from '../lib/payload';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load env vars
const envPath = path.resolve(__dirname, '../.env');
console.log('Loading .env from:', envPath);
const result = dotenv.config({ path: envPath });

if (result.error) {
  console.error('Error loading .env:', result.error);
}

console.log('DATABASE_URI:', process.env.DATABASE_URI);

// Fallback if not set
if (!process.env.DATABASE_URI) {
    console.log('Using fallback URI: mongodb://127.0.0.1:27017/ivyspa-cms');
    process.env.DATABASE_URI = 'mongodb://127.0.0.1:27017/ivyspa-cms';
}

const SLUG_MAPPING: Record<string, string> = {
  'collagen-lip-tattoo': 'phun-moi-collagen',
  'digital-eyeliner': 'phun-mi-digital',
  'nano-brows': 'phun-may-nano',
  'lash-lift': 'uon-mi-collagen', 
  'lash-tint': 'nhuom-mi',
  'mega-volume-lash-extensions---full-set': 'lash-mega-volume',
  'volume-lash-extensions---full-set': 'lash-volume',
  'classic-lash-extensions---full-set': 'lash-classic',
  'tattoo-removal': 'xoa-xam-cu',
  'hair-removal': 'triet-long',
  'ipl-pigmentation-treatment': 'ipl-sac-to',
  'pico-laser': 'laser-pico',
  'oxy-led-therapy': 'oxy-led',
  'anti-aging-care': 'cham-soc-lao-hoa',
  'acne-care': 'cham-soc-mun',
  'complete-body-care': 'cham-soc-toan-than',
  'belly-contouring': 'giam-mo',
  'full-body-whitening-scrub': 'tam-trang',
  'thai-massage': 'massage-thai',
  'facial-massage': 'massage-mat',
  'full-body-massage': 'massage-body',
  'brazilian': 'wax-brazilian',
  'full-body': 'laser-full-body',
  'underarm-odor--brightening-therapy': 'underarm-treatment',
  'keratosis-pilaris-smoothing-treatment': 'keratosis-pilaris',
  'back-acne--folliculitis-solution': 'back-acne-treatment',
  'acne-scars--blemish-revision': 'acne-scar-treatment',
  'the-ivy-signature-package': 'ivy-signature-package',
  'skin-tag--mole-removal': 'skin-tag-removal',
  'melasma--freckles-solution': 'melasma-treatment',
  'vip-whitening-program': 'vip-whitening',
  'skin-renewal-treatment': 'skin-renewal',
  'eye-collagen-treatment': 'eye-collagen',
  '24k-pure-gold-facial': '24k-gold-facial',
  'nano-diamond-silk-facial': 'nano-diamond-facial',
  'snow-white-brightening-facial': 'snow-white-facial',
  'detox-co-facial': 'detox-co2-facial',
  'lift--tone-facial': 'lift-tone-facial',
  'ivys-signature-facial': 'ivy-signature-facial',
  'skin-analysis-by-medical-esthetician': 'skin-analysis',
  'flora-hoa-n': 'package-flora',
  'stream-sui---best-seller': 'package-stream',
  'cloud-my': 'package-cloud',
  'wave-sng': 'package-wave',
  'blossom-hoa': 'package-blossom',
  'breeze-gi': 'package-breeze',
  'mega-volume-lashes': 'lash-mega-volume',
  'volume-lashes': 'lash-volume',
  'classic-lashes': 'lash-classic',
  'bottom-eyeliner': 'pmu-eyeliner-bottom',
  'top-eyeliner': 'pmu-eyeliner-top',
  'lip-tint--shading': 'pmu-lips',
  'combo-laser-removal--correction': 'pmu-brows-removal',
  'brows-correction': 'pmu-brows-correction',
  'ombre-shading-brows': 'pmu-brows-ombre',
  'downsize-belly-sculpting-massage': 'belly-massage',
  'herbal-foot-massage---60-min': 'foot-massage-60',
  'herbal-foot-massage---30-min': 'foot-massage-30',
  'hot-stone-body-massage---120-min': 'hot-stone-massage-120',
  'hot-stone-body-massage---90-min': 'hot-stone-massage-90',
  'hot-stone-body-massage---60-min': 'hot-stone-massage-60',
  'hot-stone-body-massage---30-min': 'hot-stone-massage-30',
  'full-body-scrub--whitening': 'body-scrub-whitening',
  'ivy-oriental-head-spa': 'oriental-head-spa',
  'xerf-skin-lifting--the-future-of-non-invasive-rejuvenation': 'xerf-skin-lifting'
};

async function updateImages() {
  const payload = await getPayloadClient();
  
  console.log('Fetching services...');
  const services = await payload.find({
    collection: 'services',
    limit: 1000,
  });

  console.log(`Found ${services.docs.length} services.`);

  let updatedCount = 0;
  const publicDir = path.join(__dirname, '../public');

  for (const doc of services.docs) {
    const slug = doc.slug;
    if (!slug) continue;

    // Check if SVG exists
    let targetSlug = slug;
    if (SLUG_MAPPING[slug]) {
        targetSlug = SLUG_MAPPING[slug];
    }

    const svgPath = `/assets/images/services/${targetSlug}.svg`;
    const fullPath = path.join(publicDir, svgPath);

    if (fs.existsSync(fullPath)) {
      // Update document
      // We unset 'image' to ensure 'imageUrl' is used
      // Note: In Payload, to unset a relationship, we might need to pass null
      
      try {
        await payload.update({
          collection: 'services',
          id: doc.id,
          data: {
            imageUrl: svgPath,
            image: null, 
          },
        });
        console.log(`Updated ${slug} -> ${svgPath}`);
        updatedCount++;
      } catch (e: any) {
        console.error(`Failed to update ${slug}:`, e.message);
      }
    } else {
      console.warn(`SVG not found for ${slug} (checked ${fullPath})`);
    }
  }

  console.log(`Finished. Updated ${updatedCount} services.`);
  process.exit(0);
}

updateImages();
