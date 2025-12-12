import { getPayload } from 'payload';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from project root
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config({ path: path.resolve(__dirname, '../.env.local'), override: true });

// Dynamic import to ensure env vars are loaded first
const { default: config } = await import('../payload.config');

const PARTNERS = [
  {
    name: "Cynosure",
    website: "https://www.cynosure.com/",
    description: "Leader in medical aesthetics technology.",
    order: 1
  },
  {
    name: "HydraFacial",
    website: "https://hydrafacial.com/",
    description: "The best skin of your life.",
    order: 2
  },
  {
    name: "Image Skincare",
    website: "https://imageskincare.com/",
    description: "Professional skincare products.",
    order: 3
  },
  {
    name: "Zo Skin Health",
    website: "https://zoskinhealth.com/",
    description: "Medical-grade skincare.",
    order: 4
  },
  {
    name: "InMode",
    website: "https://inmodemd.com/",
    description: "Innovative medical technologies.",
    order: 5
  },
  {
    name: "Candela",
    website: "https://candelamedical.com/",
    description: "Science. Results. Trust.",
    order: 6
  }
];

async function seed() {
  const payload = await getPayload({ config });

  console.log('🌱 Starting Partners seed...');

  // 1. Create a placeholder logo from URL
  let logoId;
  const PLACEHOLDER_URL = 'https://placehold.co/200x100.png';

  try {
    console.log(`⬇️ Fetching placeholder logo from ${PLACEHOLDER_URL}...`);
    const response = await fetch(PLACEHOLDER_URL);
    
    if (!response.ok) throw new Error(`Failed to fetch placeholder: ${response.statusText}`);
    
    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Check if this placeholder already exists to avoid duplicates
    const existingMedia = await payload.find({
      collection: 'media',
      where: {
        filename: {
          equals: 'partner-placeholder.png',
        },
      },
    });

    if (existingMedia.docs.length > 0) {
      logoId = existingMedia.docs[0].id;
      console.log(`✅ Using existing placeholder media ID: ${logoId}`);
    } else {
      const mediaDoc = await payload.create({
        collection: 'media',
        data: {
          alt: 'Partner Placeholder Logo',
        },
        file: {
          data: buffer,
          name: 'partner-placeholder.png',
          mimetype: 'image/png',
          size: buffer.length,
        },
      });
      logoId = mediaDoc.id;
      console.log(`✅ Created new placeholder media ID: ${logoId}`);
    }

  } catch (error) {
    console.error('❌ Error creating placeholder media:', error);
    // Fallback to finding any media if fetch fails
    const media = await payload.find({
      collection: 'media',
      limit: 1,
    });
    
    if (media.docs.length > 0) {
      logoId = media.docs[0].id;
      console.log(`⚠️ Fallback: Using existing media ID: ${logoId}`);
    } else {
      console.error('❌ No media found and failed to create placeholder.');
      process.exit(1);
    }
  }

  for (const partner of PARTNERS) {
    const existing = await payload.find({
      collection: 'partners',
      where: {
        name: {
          equals: partner.name,
        },
      },
    });

    if (existing.docs.length > 0) {
      console.log(`  - Partner "${partner.name}" already exists. Skipping.`);
    } else {
      await payload.create({
        collection: 'partners',
        data: {
          ...partner,
          logo: logoId,
        },
      });
      console.log(`  + Created Partner: ${partner.name}`);
    }
  }

  console.log('-----------------------------------');
  console.log('✅ Partners seed completed!');
  process.exit(0);
}

seed();
