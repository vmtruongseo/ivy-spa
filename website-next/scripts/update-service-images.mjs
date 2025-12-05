import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const servicesFilePath = path.join(__dirname, '..', 'data', 'services.ts');
let content = fs.readFileSync(servicesFilePath, 'utf8');

// Regex to find service objects and replace image URLs
// We look for "id": "something" ... "image": "https://..."
// This is a bit complex with regex because of nesting and order.
// However, looking at the file, "id" is consistently at the top of the object.

// Strategy:
// 1. Find all occurrences of `id: "..."`
// 2. For each occurrence, find the nearest `image: "..."` that follows it (before the next `id` or end of object).
// 3. Replace it.

// Actually, we can just iterate through the known IDs and replace the image for that block.
const services = [
  'skin-analysis', 'ivy-signature-facial', 'lift-tone-facial', 'detox-co2-facial', 
  'snow-white-facial', 'hydrafacial', 'nano-diamond-facial', '24k-gold-facial', 
  'eye-collagen', 'back-facial', 'skin-detox', 'skin-renewal', 'vip-whitening', 
  'melasma-treatment', 'skin-tag-removal', 'ivy-signature-package', 
  'acne-scar-treatment', 'back-acne-treatment', 'xerf-skin-lifting', 
  'oriental-head-spa', 'body-scrub-whitening', 'underarm-treatment', 
  'keratosis-pilaris', 'hot-stone-massage-30', 'hot-stone-massage-60', 
  'hot-stone-massage-90', 'hot-stone-massage-120', 'foot-massage-30', 
  'foot-massage-60', 'belly-massage', 'pmu-brows-ombre', 'pmu-brows-correction', 
  'pmu-brows-removal', 'pmu-lips', 'pmu-eyeliner-top', 'pmu-eyeliner-bottom', 
  'lash-classic', 'lash-volume', 'lash-mega-volume', 'lash-removal', 
  'package-breeze', 'package-blossom', 'package-wave', 'package-cloud', 
  'package-stream', 'package-flora', 'wax-eyebrows', 'wax-upper-lip', 
  'wax-chin', 'wax-full-legs', 'wax-half-legs', 'wax-full-arms', 'wax-half-arms', 
  'wax-underarms', 'wax-full-face', 'wax-brazilian', 'laser-lips', 'laser-chin', 
  'laser-full-face', 'laser-underarms', 'laser-full-arms', 'laser-chest', 
  'laser-bikini', 'laser-full-legs', 'laser-full-body'
];

let updatedContent = content;

services.forEach(id => {
  // Regex to match the specific service block
  // We assume "id": "ID" is unique.
  // We look for "id": "ID" ... "image": "URL"
  // We use [\s\S]*? to match anything (including newlines) non-greedily until "image"
  const regex = new RegExp(`("id":\\s*"${id}",[\\s\\S]*?"image":\\s*)"https://images.unsplash.com/[^"]+"`, 'g');
  
  if (regex.test(updatedContent)) {
    updatedContent = updatedContent.replace(regex, `$1"/assets/images/services/${id}.svg"`);
    console.log(`✅ Updated image for: ${id}`);
  } else {
    // Also check if it was already updated to .jpg (from previous run) and fix it to .svg
    const jpgRegex = new RegExp(`("id":\\s*"${id}",[\\s\\S]*?"image":\\s*)"/assets/images/services/${id}.jpg"`, 'g');
    if (jpgRegex.test(updatedContent)) {
        updatedContent = updatedContent.replace(jpgRegex, `$1"/assets/images/services/${id}.svg"`);
        console.log(`✅ Fixed .jpg to .svg for: ${id}`);
    } else {
        console.log(`⚠️ Could not find/update image for: ${id}`);
    }
  }
});

// Also update Categories images if they match the pattern
// Categories have "id": "facial", "slug": "facial", "image": "..."
const categories = [
  'facial', 'medical-treatment', 'advanced-treatment', 'anti-aging', 'head-spa',
  'body-treatment', 'massage', 'pmu', 'lashes', 'packages', 'waxing', 'body', 'laser', 'laser-hair-removal'
];

categories.forEach(id => {
    // Categories might use the same image as a service, or a generic one.
    // For now, let's check if we have a placeholder for the category ID.
    // If not, we might want to generate one or leave it.
    // The user asked for /assets/images/services/*.jpg
    // Let's see if we generated placeholders for categories.
    // The script I ran only had services.
    // But some category IDs overlap with service IDs (e.g. 'facial' vs 'facial-care').
    // Let's skip categories for now unless requested, or if they are broken.
    // The user specifically mentioned /assets/images/services/*.jpg
});

fs.writeFileSync(servicesFilePath, updatedContent, 'utf8');
console.log('🎉 Finished updating services.ts');
