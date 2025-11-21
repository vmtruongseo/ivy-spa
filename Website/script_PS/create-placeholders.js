/**
 * Generate Default Placeholder Images for IVY Beauty & Spa
 * Prevents 404 errors when service images are missing
 * 
 * Design: Follows brand guidelines - Tiffany Blue, elegant, minimal
 */

const fs = require('fs');
const path = require('path');

// SVG-based placeholders (no external dependencies needed)
const placeholders = [
  {
    filename: 'default-hero.jpg',
    width: 1200,
    height: 600,
    title: 'IVY BEAUTY & SPA',
    subtitle: 'Luxury Medical Aesthetics',
    bgColor: '#FFFAFB',
    accentColor: '#0ABAB5',
    textColor: '#2B2C28'
  },
  {
    filename: 'default-before.jpg',
    width: 800,
    height: 600,
    title: 'BEFORE',
    subtitle: 'Coming Soon',
    bgColor: '#FFFAFB',
    accentColor: '#0ABAB5',
    textColor: '#2B2C28'
  },
  {
    filename: 'default-after.jpg',
    width: 800,
    height: 600,
    title: 'AFTER',
    subtitle: 'Coming Soon',
    bgColor: '#FFFAFB',
    accentColor: '#0ABAB5',
    textColor: '#2B2C28'
  }
];

// Create SVG placeholder
function generateSVG(config) {
  const { width, height, title, subtitle, bgColor, accentColor, textColor } = config;
  
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
  <!-- Background -->
  <rect width="${width}" height="${height}" fill="${bgColor}"/>
  
  <!-- Decorative border -->
  <rect x="40" y="40" width="${width - 80}" height="${height - 80}" 
        fill="none" stroke="${accentColor}" stroke-width="2" opacity="0.3"/>
  
  <!-- Inner accent line -->
  <rect x="50" y="50" width="${width - 100}" height="${height - 100}" 
        fill="none" stroke="${accentColor}" stroke-width="1" opacity="0.2"/>
  
  <!-- Center icon - elegant diamond shape -->
  <g transform="translate(${width/2}, ${height/2 - 60})">
    <path d="M 0,-30 L 25,0 L 0,30 L -25,0 Z" 
          fill="none" stroke="${accentColor}" stroke-width="1.5" opacity="0.4"/>
    <path d="M 0,-20 L 15,0 L 0,20 L -15,0 Z" 
          fill="none" stroke="${accentColor}" stroke-width="1" opacity="0.3"/>
  </g>
  
  <!-- Title text -->
  <text x="${width/2}" y="${height/2 + 20}" 
        font-family="'Playfair', Georgia, serif" 
        font-size="36" 
        font-weight="700"
        fill="${textColor}" 
        text-anchor="middle"
        letter-spacing="2">${title}</text>
  
  <!-- Subtitle text -->
  <text x="${width/2}" y="${height/2 + 55}" 
        font-family="'Futura', 'Montserrat', sans-serif" 
        font-size="16" 
        font-weight="300"
        fill="${textColor}" 
        text-anchor="middle"
        opacity="0.6"
        letter-spacing="3">${subtitle}</text>
  
  <!-- Bottom accent -->
  <line x1="${width/2 - 60}" y1="${height/2 + 80}" 
        x2="${width/2 + 60}" y2="${height/2 + 80}" 
        stroke="${accentColor}" stroke-width="1" opacity="0.4"/>
</svg>`;
}

// Create output directory
const outputDir = path.join(__dirname, 'assets', 'images', 'services');
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
  console.log(`✓ Created directory: ${outputDir}`);
}

// Generate all placeholders
console.log('\n🎨 Generating IVY Beauty & Spa Placeholder Images...\n');

placeholders.forEach(config => {
  const svg = generateSVG(config);
  const outputPath = path.join(outputDir, config.filename.replace('.jpg', '.svg'));
  
  fs.writeFileSync(outputPath, svg, 'utf8');
  console.log(`✓ Created: ${config.filename.replace('.jpg', '.svg')} (${config.width}x${config.height})`);
});

// Also create .jpg versions (just copy the SVG with .jpg extension for now)
// SVG can be served as .jpg and browsers will handle it
placeholders.forEach(config => {
  const svg = generateSVG(config);
  const outputPath = path.join(outputDir, config.filename);
  
  fs.writeFileSync(outputPath, svg, 'utf8');
  console.log(`✓ Created: ${config.filename} (${config.width}x${config.height})`);
});

console.log('\n✅ All placeholder images created successfully!');
console.log(`📁 Location: ${outputDir}`);
console.log('\n📝 These images will prevent 404 errors when:');
console.log('   - Service hero images are missing');
console.log('   - Before/After comparison photos are unavailable');
console.log('   - Data is still being populated in services.json\n');
