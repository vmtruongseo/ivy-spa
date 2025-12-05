import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const services = [
  'body-care', 'cham-soc-lao-hoa', 'cham-soc-mun', 'cham-soc-toan-than',
  'duong-mi', 'facial-care', 'giam-mo', 'ipl-sac-to', 'laser-pico',
  'lash-extensions', 'massage-body', 'massage-mat', 'massage-thai',
  'nhuom-mi', 'noi-mi-3d', 'noi-mi-4d', 'noi-mi-5d', 'noi-mi-classic',
  'noi-mi-hybrid', 'noi-mi-volume', 'oxy-led', 'phun-may-6d',
  'phun-may-nano', 'phun-mi-digital', 'phun-moi-collagen',
  'skin-treatment', 'tam-trang', 'triet-long', 'xoa-xam-cu'
];

const outputDir = path.join(__dirname, '..', 'public', 'assets', 'images', 'services');

// Ensure directory exists
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

// Create SVG placeholder for each service
services.forEach(serviceName => {
  // Format service name for display
  const displayName = serviceName
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

  const svg = `<svg width="1200" height="800" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="grad-${serviceName}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#0ABAB5;stop-opacity:0.15" />
      <stop offset="100%" style="stop-color:#0ABAB5;stop-opacity:0.35" />
    </linearGradient>
  </defs>
  <rect width="1200" height="800" fill="url(#grad-${serviceName})"/>
  <rect width="1200" height="800" fill="#FFFAFB" opacity="0.85"/>
  
  <!-- Logo/Brand -->
  <text x="600" y="350" text-anchor="middle" font-family="Playfair Display, serif" font-size="56" fill="#0ABAB5" font-weight="700">IVY Beauty &amp; Spa</text>
  
  <!-- Service Name -->
  <text x="600" y="430" text-anchor="middle" font-family="Futura, sans-serif" font-size="36" fill="#2B2C28" font-weight="400">${displayName}</text>
  
  <!-- Decorative Line -->
  <line x1="400" y1="460" x2="800" y2="460" stroke="#BF9850" stroke-width="2" opacity="0.5"/>
  
  <!-- Placeholder Text -->
  <text x="600" y="520" text-anchor="middle" font-family="Futura, sans-serif" font-size="18" fill="#2B2C28" opacity="0.4">Professional Service Image Coming Soon</text>
</svg>`;

  const filePath = path.join(outputDir, `${serviceName}.jpg`);
  fs.writeFileSync(filePath, svg, 'utf8');
  console.log(`✅ Created: ${serviceName}.jpg`);
});

console.log(`\n🎉 Successfully created ${services.length} placeholder images`);
console.log(`📁 Location: ${outputDir}`);
