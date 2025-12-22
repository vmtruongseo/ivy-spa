
import fs from 'fs';
import path from 'path';
import { getPayloadClient } from '../src/lib/payload';
import { stringify } from 'csv-stringify/sync';

// Path to the Services markdown file
const SERVICES_FILE_PATH = "c:\\Khach hang\\IVY spa\\Brief_Information\\New Website Content 2025-12-20\\Services.md";

// Raw Content from Services Categories.md (Preserved from previous script for Category Descriptions)
// WE NEED THIS because Services.md doesn't have the rich descriptions for Categories themselves, only for services.
const CATEGORIES_MD = `
## **PROFESSIONAL FACIALS**

Professional Facials at IVY Beauty & Spa are designed to address the skin’s needs from cleansing and hydration to lifting, brightening, and overall rejuvenation. Each treatment is carefully customized based on expert skin analysis, combining advanced techniques with medical-grade products to deliver visible, long-lasting results. These facials not only improve skin health but also provide deep relaxation and a radiant, balanced complexion.

## **SPECIAL FACIAL TREATMENTS**

Special Facial Treatments at IVY Beauty & Spa are designed for clients seeking advanced, targeted skin solutions beyond traditional facials. These treatments combine cutting-edge technologies, bio-active ingredients, and medical-grade protocols to address specific concerns such as dehydration, aging, loss of elasticity, uneven texture, and congested skin—delivering visible, refined results.

## **MEDICAL SKIN TREATMENTS**

Medical Skin Treatments at IVY Beauty & Spa are designed to address complex skin concerns such as melasma, acne, aging, and overall skin deterioration. Each treatment is built on medical-grade protocols and advanced technologies to deeply repair, restore, and rejuvenate the skin from within—delivering visible and long-lasting improvements.

## **THE IVY SIGNATURE PACKAGE**

The IVY Signature Package is a fully personalized skin transformation journey, created for clients seeking comprehensive, long-term results. By combining top-tier medical technologies, advanced treatments, and expert skin analysis, this exclusive program is designed to dramatically improve skin quality, structure, and overall appearance.

## **SKIN CONDITIONS – ADVANCED TREATMENTS**

Our Advanced Skin Condition Treatments are specifically developed to correct acne, scars, oily skin, enlarged pores, and post-acne damage. Each protocol targets the root cause of the condition while supporting skin healing, regeneration, and long-term balance using medical-grade solutions.

## **MEDICAL AESTHETIC INJECTABLE SERVICES**

Medical Aesthetic Injectable Services at IVY Beauty & Spa are designed to enhance facial harmony, restore volume, and rejuvenate the skin with precision and safety. Using clinically approved injectables such as Botox®, dermal fillers, biostimulators, and PRP/PRF, each treatment is carefully customized to achieve natural-looking, balanced, and long-lasting results.

## **IV THERAPY & WELLNESS INFUSIONS**

IV Therapy & Wellness Infusions at IVY Beauty & Spa deliver essential vitamins and nutrients directly into the bloodstream for maximum absorption and optimal effectiveness. Designed to support skin health, energy levels, immune function, and overall well-being, these infusions offer a powerful inside-out approach to beauty and wellness.

## **XERF SKIN LIFTING**

XERF Skin Lifting is a next-generation, non-invasive rejuvenation technology designed to lift, firm, and restore facial structure from deep within the skin. By targeting the dermis and subcutaneous layers, XERF stimulates collagen and elastin regeneration, delivering immediate tightening and long-term structural rejuvenation—without needles or downtime.

## **HEAD SPA**

IVY Oriental Head Spa is a deeply relaxing, ritual-inspired treatment that restores balance to both body and mind. Combining herbal cleansing, acupressure massage, and gentle facial lifting techniques, this experience relieves tension in the scalp, neck, shoulders, and upper back while promoting circulation and mental clarity.

## **BODY TREATMENTS**

Body Treatments at IVY Beauty & Spa are designed to smooth, brighten, and rejuvenate the skin while supporting detoxification and overall body confidence. Using advanced exfoliation, brightening protocols, and targeted treatments, each service improves skin texture, tone, and comfort.

## **SWEDEN RELAXATION MASSAGE**

Sweden Relaxation Massage focuses on releasing physical tension while calming the nervous system. Through rhythmic strokes, warm stones, and herbal techniques, this massage promotes circulation, muscle relaxation, and deep mental ease.

## **PERMANENT MAKEUP**

Permanent Makeup at IVY Beauty & Spa enhances natural features with precision, balance, and long-lasting definition. Each PMU service is carefully customized to complement facial structure, skin tone, and personal style while maintaining a soft, natural look.

## **EYELASH EXTENSIONS, WAXING & LASER HAIR REMOVAL**

This service group offers complete beauty refinement—from enhancing the eyes to achieving smooth, hair-free skin. Using professional techniques and advanced technology, each treatment focuses on comfort, precision, and long-lasting results.

## **VALUE PACKAGES**

IVY Value Packages are thoughtfully curated combinations designed to deliver the ultimate spa experience at exceptional value. By pairing complementary treatments, these packages provide deeper relaxation, enhanced skin benefits, and extended self-care in one seamless journey.
`;

// Helper to slugify
const slugify = (text: string) => text.toLowerCase().replace(/ & /g, '-').replace(/[^\w-]+/g, '-').replace(/--+/g, '-').replace(/^-+|-+$/g, '');

// Parse Categories
const parseCategories = (md: string) => {
    const blocks = md.split(/^## \*\*(.+)\*\*$/gm);
    // blocks[0] is empty or intro
    const categories: any[] = [];
    for (let i = 1; i < blocks.length; i += 2) {
        const title = blocks[i].trim();
        const desc = blocks[i + 1].trim();
        categories.push({
            name: title.replace(' – ', ' - ').replace('PMU)', 'PMU'),
            slug: slugify(title),
            description: desc,
            type: 'service',
            children: [] // Services
        });
    }
    return categories;
};

/**
 * Universal Parsing Strategy (State Machine):
 * Iterate line by line to handle mixed content (Headers + Price lines, Lists, Tables).
 */
function parseServices(md: string) {
    const sections = md.split(/^# \*\*(.+)\*\*/gm);
    const serviceMap: Record<string, any[]> = {};

    for (let i = 1; i < sections.length; i += 2) {
        let catName = sections[i].trim();
        if (catName === 'SKIN CONDITIONS ADVANCED TREATMENTS') {
            catName = 'SKIN CONDITIONS – ADVANCED TREATMENTS';
        }

        const content = sections[i + 1];
        const lines = content.split('\n');
        const services: any[] = [];

        let currentService: any = null;
        let currentGroupTitle = catName;

        // Helper to push current service
        const commitService = () => {
            if (currentService && (Number(currentService.price) > 0 || currentService.name)) {
                // Validate Name
                if (!currentService.name || currentService.name.length < 2) {
                    currentService.name = `${currentGroupTitle} Service`;
                }

                // Fallback for empty description
                if (!currentService.description) {
                    currentService.description = `Category: ${currentGroupTitle}`;
                } else {
                    currentService.description = currentService.description.trim();
                }

                currentService.slug = slugify(currentService.name);
                services.push(currentService);
            }
            currentService = null;
        }

        for (let j = 0; j < lines.length; j++) {
            const line = lines[j].trim();
            if (!line) continue;
            if (line === '---') {
                commitService();
                continue;
            }

            // 1. Check for Service Header (## or ###)
            const headerMatch = line.match(/^(?:###|##)\s*\*\*(.+)\*\*/);
            if (headerMatch) {
                commitService(); // Commit previous
                const name = headerMatch[1].trim();
                currentGroupTitle = name; // Update context

                // Start new service context
                currentService = {
                    name: name,
                    price: 0,
                    duration: 60,
                    description: ''
                };
                continue;
            }

            // 2. Check for Price Line & determine if it's a New Service or Detail
            if (line.includes('$')) {
                // Parse Price & Duration
                const priceMatch = line.match(/\$\s?([0-9,.]+)/);
                const priceVal = priceMatch ? parseFloat(priceMatch[1].replace(/,/g, '')) : 0;

                const durMatch = line.match(/(\d+)\s*(?:min|mins|minutes)/i);
                const durationVal = durMatch ? parseInt(durMatch[1]) : 60;

                // Analyze text to see if it's a new name
                let cleanText = line.replace(/^[*|-]\s*/, '') // Remove bullet
                    .replace(/\*\*/g, '')      // Remove bold
                    .replace(/\$\s?[0-9,.]+/, '') // Remove price
                    .replace(/(\d+)\s*(?:min|mins|minutes)/i, '') // Remove duration
                    .replace(/–|-|\\-/g, '')   // Remove dashes/escapes
                    .replace(/\/ unit|\/ session|\/ area/gi, '') // Remove common units
                    .trim();

                // If cleanText is empty (or just symbols like /), it's a detail line for currentService.
                // If cleanText has content (e.g. "Botox", "Lips"), it's a NEW service.
                const isDetailLine = cleanText.length < 2 && currentService && currentService.price === 0;

                if (isDetailLine) {
                    // It's the price for the HEADER service (e.g. "90 mins - $290")
                    if (currentService) {
                        currentService.price = priceVal;
                        if (durMatch) currentService.duration = durationVal;
                    }
                } else {
                    // It's a NEW service (List Item or Implicit Item) e.g. "Botox - $9.5"
                    commitService(); // Commit pending 

                    // Extract Name from the ORIGINAL line (cleaner extraction)
                    let cleanName = line.replace(/^[*|-]\s*/, '').replace(/\*\*/g, '');
                    let namePart = cleanName.split(/–|-|\$/)[0].trim();
                    if (namePart.endsWith('\\')) namePart = namePart.slice(0, -1).trim(); // Fix escaped dash trailing

                    // Contextual Naming
                    if (namePart.toLowerCase().includes('/ area') || namePart.toLowerCase().includes('/ session')) {
                        namePart = currentGroupTitle;
                    }

                    if (currentGroupTitle && !namePart.includes(currentGroupTitle) &&
                        (['Lips', 'Chin', 'Full Face', 'Chest', 'Underarms', 'Legs', 'Arms', 'Back', 'Bikini', 'Brazilian'].some(k => namePart.includes(k)))) {
                        if (!namePart.startsWith(currentGroupTitle)) {
                            namePart = `${currentGroupTitle} - ${namePart}`;
                        }
                    }
                    if (!namePart && currentGroupTitle) namePart = `${currentGroupTitle} Item`;

                    currentService = {
                        name: namePart,
                        price: priceVal,
                        duration: durationVal,
                        description: `Category: ${currentGroupTitle}`
                    };
                    commitService(); // Commit immediately
                }
            } else {
                // No price. Append to description if current service exists
                if (currentService) {
                    const cleanDescription = line.replace(/^\*\*/, '').replace(/\*\*$/, '').trim();
                    if (cleanDescription) {
                        if (currentService.description) {
                            currentService.description += '\n' + cleanDescription;
                        } else {
                            currentService.description = cleanDescription;
                        }
                    }
                }
            }
        }
        commitService(); // Flush last

        serviceMap[catName] = services;
    }
    return serviceMap;
}

// Helper to Title Case with Exceptions
function toTitleCase(str: string) {
    if (!str) return '';

    // Exception list (keep these as UPPERCASE)
    const EXCEPTIONS = ['XERF', 'IVY', 'LED', 'IPL', 'PRP', 'PRF', 'PMU', 'EMR'];

    // Check if the word is an exception
    const words = str.split(' ');
    const titleCasedWords = words.map(word => {
        const upperWord = word.toUpperCase().replace(/[^A-Z]/g, ''); // Extract letters to check against exceptions
        if (EXCEPTIONS.includes(upperWord)) {
            return word.toUpperCase(); // Preserve original or force upper if matches, but better to keep original casing if it matches checks
        }

        // If string is ALL CAPS (length > 3), convert to Title Case
        if (word === word.toUpperCase() && word.length > 3) {
            return word.charAt(0).toUpperCase() + word.substring(1).toLowerCase();
        }
        return word;
    });

    return titleCasedWords.join(' ');
}

// Check duplicates and append index if needed
function getUniqueSlug(slug: string, existingSlugs: Set<string>) {
    let newSlug = slug;
    let counter = 1;
    while (existingSlugs.has(newSlug)) {
        newSlug = `${slug}-${counter}`;
        counter++;
    }
    existingSlugs.add(newSlug);
    return newSlug;
}

async function seed() {
    console.log('🌱 Enhanced Seeding Services & Categories...');

    // Read MD File
    let servicesMdContent = "";
    try {
        servicesMdContent = fs.readFileSync(SERVICES_FILE_PATH, 'utf-8');
    } catch (e) {
        console.error("Failed to read Services.md", e);
        return;
    }

    const payload = await getPayloadClient();

    // 1. Parse Data
    const categoryData = parseCategories(CATEGORIES_MD);
    const serviceMap = parseServices(servicesMdContent);

    console.log(`Parsed ${Object.keys(serviceMap).length} categories of services.`);

    // 2. Process Categories & Services
    const validCategoryIds: string[] = [];
    const createdServiceSlugs = new Set<string>();

    for (const [catIdx, cat] of categoryData.entries()) {
        console.log(`Processing Category: ${cat.name}`);

        // Find or Create Category
        let catId;
        const existingCat = await payload.find({
            collection: 'categories' as any,
            where: { slug: { equals: cat.slug } },
            limit: 1,
        });

        // Use increments of 10 for ordering (10, 20, 30...)
        const catOrder = (catIdx + 1) * 10;
        const finalCatName = toTitleCase(cat.name);

        if (existingCat.docs.length > 0) {
            catId = existingCat.docs[0].id;
            await payload.update({
                collection: 'categories' as any,
                id: catId,
                data: {
                    name: finalCatName,
                    description: cat.description,
                    type: 'service',
                    order: catOrder
                },
                locale: 'en'
            });
            await payload.update({
                collection: 'categories' as any,
                id: catId,
                data: { name: finalCatName },
                locale: 'vi'
            });
        } else {
            const created = await payload.create({
                collection: 'categories' as any,
                data: {
                    name: finalCatName,
                    slug: cat.slug,
                    description: cat.description,
                    type: 'service',
                    order: catOrder
                },
                locale: 'en'
            });
            catId = created.id;
        }
        validCategoryIds.push(catId);

        // Process Services
        let services = serviceMap[cat.name];
        if (!services) {
            const key = Object.keys(serviceMap).find(k => slugify(k) === cat.slug);
            if (key) services = serviceMap[key];
        }

        if (services && services.length > 0) {
            console.log(`  > Found ${services.length} services for ${cat.name}`);

            for (const [svcIdx, s] of services.entries()) {
                const uniqueSlug = getUniqueSlug(s.slug, createdServiceSlugs);
                const finalName = toTitleCase(s.name);
                const finalDesc = s.description;
                // Use increments of 10 for ordering services too
                const svcOrder = (svcIdx + 1) * 10;

                const existingService = await payload.find({
                    collection: 'services' as any,
                    where: { slug: { equals: uniqueSlug } },
                    limit: 1
                });

                if (existingService.docs.length > 0) {
                    await payload.update({
                        collection: 'services' as any,
                        id: existingService.docs[0].id,
                        data: {
                            name: finalName,
                            price: s.price,
                            duration: s.duration,
                            category: catId,
                            description: finalDesc,
                            isActive: true,
                            order: svcOrder
                        },
                        locale: 'en'
                    });
                    await payload.update({
                        collection: 'services' as any,
                        id: existingService.docs[0].id,
                        data: { name: finalName, description: finalDesc || '' },
                        locale: 'vi'
                    });
                } else {
                    const newS = await payload.create({
                        collection: 'services' as any,
                        data: {
                            name: finalName,
                            slug: uniqueSlug,
                            price: s.price,
                            duration: s.duration,
                            category: catId,
                            description: finalDesc || '',
                            isActive: true,
                            order: svcOrder
                        },
                        locale: 'en'
                    });
                    await payload.update({
                        collection: 'services' as any,
                        id: newS.id,
                        data: { name: finalName, description: finalDesc || '' },
                        locale: 'vi'
                    });
                }
            }
        } else {
            console.warn(`  ! No services found for category: ${cat.name}`);
        }
    }

    console.log('------------------------------------------------');
    console.log('✅ Seeding Complete!');
    console.log(`📊 Summary:`);
    console.log(`   - Categories Processed: ${categoryData.length}`);
    console.log(`   - Total Services Parsed: ${Object.values(serviceMap).reduce((acc: number, val: any) => acc + (val as any[]).length, 0)}`);
    console.log('   - Deduplication: Handled via slug check (existing services updated, new ones created).');

    // Export to CSV
    try {
        console.log('📄 Exporting to CSV...');
        const csvRows: any[] = [];
        for (const catName in serviceMap) {
            const formattedCatName = toTitleCase(catName);
            const services = serviceMap[catName];
            for (const [index, s] of services.entries()) {
                csvRows.push({
                    Category: formattedCatName,
                    Order: (index + 1) * 10,
                    Name: toTitleCase(s.name),
                    Price: s.price,
                    Duration: s.duration,
                    Slug: s.slug,
                    Description: s.description || ''
                });
            }
        }
        const csvOutput = stringify(csvRows, { header: true });
        const exportPath = path.resolve(process.cwd(), 'services_export.csv');
        fs.writeFileSync(exportPath, csvOutput);
        console.log(`✅ CSV Exported to: ${exportPath}`);
    } catch (err) {
        console.error('❌ Failed to export CSV:', err);
    }

    process.exit(0);
}

seed();
