import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Paths
const SERVICES_PATH = path.join(__dirname, '../assets/data/services.json');
const TEMP_DIR = path.join(__dirname, '../assets/data/temp');
const CATEGORIES_PATH = path.join(TEMP_DIR, 'categories-update.json');
const SERVICES_PART1_PATH = path.join(TEMP_DIR, 'services-update-part1.json');
const SERVICES_PART2_PATH = path.join(TEMP_DIR, 'services-update-part2.json');

// Helper to slugify
function slugify(text) {
    return text.toString().toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, '') // remove non-alphanumeric except spaces and hyphens
        .replace(/\s+/g, '-')         // replace spaces with hyphens
        .replace(/-+/g, '-');         // remove duplicates
}

function mergeData() {
    console.log('Reading data files...');

    // Read Original
    let originalData;
    try {
        const raw = fs.readFileSync(SERVICES_PATH, 'utf8');
        originalData = JSON.parse(raw);
    } catch (e) {
        console.error('Failed to read services.json:', e);
        process.exit(1);
    }

    // Read New Data
    const newCategories = JSON.parse(fs.readFileSync(CATEGORIES_PATH, 'utf8'));
    const newServices1 = JSON.parse(fs.readFileSync(SERVICES_PART1_PATH, 'utf8'));
    const newServices2 = JSON.parse(fs.readFileSync(SERVICES_PART2_PATH, 'utf8'));
    const allNewServices = [...newServices1, ...newServices2];

    console.log(`Original: ${originalData.categories.length} categories, ${originalData.services.length} services.`);
    console.log(`New: ${newCategories.length} categories, ${allNewServices.length} services.`);

    // --- MERGE CATEGORIES ---
    console.log('Merging Categories...');
    const originalCategoriesMap = new Map(originalData.categories.map(c => [c.id, c]));

    const mergedCategories = newCategories.map(newCat => {
        const original = originalCategoriesMap.get(newCat.id);
        if (original) {
            // Preserve image, icon from original
            return {
                ...newCat,
                image: original.image || '',
                icon: original.icon || ''
            };
        } else {
            // New category
            return {
                ...newCat,
                image: '',
                icon: 'spa' // default icon
            };
        }
    });

    // --- MERGE SERVICES ---
    console.log('Merging Services...');

    // Map original services by ID
    const originalServicesMap = new Map(originalData.services.map(s => [s.id, s]));
    const originalServicesBySlug = new Map(originalData.services.map(s => [s.slug || s.id, s]));

    const mergedServices = allNewServices.map(newSvc => {
        // Generate ID from EN name
        const generatedId = slugify(newSvc.name.en);

        // Try to find match
        // Check if generatedId exists in original
        let original = originalServicesMap.get(generatedId);

        // Also consider special cases or manual ID logic if needed
        // E.g. "ivy-signature-facial" matches generated "ivys-signature-facial" -> maybe close enough?
        // We generated "ivys-signature-facial" from "Ivy's Signature Facial".
        // Keep it simple for now.

        if (original) {
            // Merge
            return {
                ...original, // keep existing fields like image, highlights forms
                ...newSvc,   // overwrite with new text
                id: original.id // ensure ID is preserved
            };
        } else {
            return {
                id: generatedId,
                slug: generatedId,
                image: '', // No image for new
                ...newSvc
            };
        }
    });

    // Construct final JSON
    const finalData = {
        categories: mergedCategories,
        services: mergedServices
    };

    // Write back
    fs.writeFileSync(SERVICES_PATH, JSON.stringify(finalData, null, 2), 'utf8');
    console.log('✅ Services.json updated successfully!');
}

mergeData();
