import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const servicesPath = path.join(__dirname, '../data/services.ts');
const imagesDir = path.join(__dirname, '../public/assets/images/services');

// Ensure images directory exists
if (!fs.existsSync(imagesDir)) {
    fs.mkdirSync(imagesDir, { recursive: true });
}

// Read services.ts
let content = fs.readFileSync(servicesPath, 'utf8');

// Regex to find all .jpg image references
// Matches: "image": "/assets/images/services/some-id.jpg"
const jpgRegex = /"image":\s*"\/(assets\/images\/services\/)([^"]+)\.jpg"/g;

let match;
let count = 0;
const servicesToFix = [];

// Find all matches first
while ((match = jpgRegex.exec(content)) !== null) {
    const fullMatch = match[0];
    const basePath = match[1]; // assets/images/services/
    const id = match[2];       // some-id
    
    servicesToFix.push({ fullMatch, basePath, id });
}

console.log(`Found ${servicesToFix.length} services still using .jpg`);

// Function to generate SVG
function generateSvg(id) {
    const width = 800;
    const height = 600;
    const colors = [
        ['#FF9A9E', '#FECFEF'], // Pink
        ['#A18CD1', '#FBC2EB'], // Purple
        ['#84FAB0', '#8FD3F4'], // Blue/Green
        ['#FFD1FF', '#FAD0C4'], // Peach
        ['#A6C0FE', '#F68084'], // Blue/Red
    ];
    const colorPair = colors[Math.floor(Math.random() * colors.length)];
    
    // Simple title case for text
    const title = id.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');

    return `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="grad-${id}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:${colorPair[0]};stop-opacity:1" />
      <stop offset="100%" style="stop-color:${colorPair[1]};stop-opacity:1" />
    </linearGradient>
  </defs>
  <rect width="100%" height="100%" fill="url(#grad-${id})" />
  <text x="50%" y="50%" font-family="Arial, sans-serif" font-size="48" font-weight="bold" fill="white" text-anchor="middle" dy=".3em">${title}</text>
  <text x="50%" y="90%" font-family="Arial, sans-serif" font-size="24" fill="white" text-anchor="middle" opacity="0.8">IVY Beauty & Spa</text>
</svg>`;
}

// Process each service
servicesToFix.forEach(({ fullMatch, basePath, id }) => {
    // 1. Generate SVG if it doesn't exist
    const svgPath = path.join(imagesDir, `${id}.svg`);
    if (!fs.existsSync(svgPath)) {
        console.log(`Generating SVG for: ${id}`);
        fs.writeFileSync(svgPath, generateSvg(id));
    }

    // 2. Replace in content
    // We replace the specific match we found
    // "image": "/assets/images/services/id.jpg" -> "image": "/assets/images/services/id.svg"
    const newString = `"image": "/${basePath}${id}.svg"`;
    content = content.replace(fullMatch, newString);
    
    // 3. Delete old jpg if it exists (cleanup)
    const jpgPath = path.join(imagesDir, `${id}.jpg`);
    if (fs.existsSync(jpgPath)) {
        try {
            fs.unlinkSync(jpgPath);
            console.log(`Deleted invalid JPG: ${id}.jpg`);
        } catch (e) {
            console.error(`Failed to delete ${id}.jpg:`, e.message);
        }
    }
    
    count++;
});

// Write back to services.ts
if (count > 0) {
    fs.writeFileSync(servicesPath, content, 'utf8');
    console.log(`\nSuccessfully updated ${count} services in services.ts from .jpg to .svg`);
} else {
    console.log('\nNo .jpg services found to update.');
}
