/**
 * Create ALL Missing Placeholder Images
 * Based on missing images report
 * 
 * Run: node create-all-placeholders.js
 */

const fs = require('fs');
const path = require('path');

const WEBSITE_ROOT = path.join(__dirname);

// Color codes
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m'
};

// SVG placeholder generator
function generateSVG(config) {
  const { width, height, title, subtitle, bgColor, accentColor, textColor, icon } = config;
  
  // Icon variations
  const icons = {
    service: `<path d="M 0,-30 L 25,0 L 0,30 L -25,0 Z" fill="none" stroke="${accentColor}" stroke-width="1.5" opacity="0.4"/>
              <path d="M 0,-20 L 15,0 L 0,20 L -15,0 Z" fill="none" stroke="${accentColor}" stroke-width="1" opacity="0.3"/>`,
    
    media: `<circle cx="0" cy="0" r="25" fill="none" stroke="${accentColor}" stroke-width="1.5" opacity="0.4"/>
            <circle cx="0" cy="0" r="15" fill="none" stroke="${accentColor}" stroke-width="1" opacity="0.3"/>`,
    
    team: `<circle cx="0" cy="-10" r="15" fill="none" stroke="${accentColor}" stroke-width="1.5" opacity="0.4"/>
           <path d="M -20,20 Q -20,0 0,0 Q 20,0 20,20" fill="none" stroke="${accentColor}" stroke-width="1.5" opacity="0.4"/>`,
    
    blog: `<rect x="-25" y="-20" width="50" height="40" rx="3" fill="none" stroke="${accentColor}" stroke-width="1.5" opacity="0.4"/>
           <line x1="-15" y1="-10" x2="15" y2="-10" stroke="${accentColor}" stroke-width="1" opacity="0.3"/>
           <line x1="-15" y1="0" x2="15" y2="0" stroke="${accentColor}" stroke-width="1" opacity="0.3"/>
           <line x1="-15" y1="10" x2="5" y2="10" stroke="${accentColor}" stroke-width="1" opacity="0.3"/>`,
    
    video: `<polygon points="0,-25 20,0 0,25" fill="none" stroke="${accentColor}" stroke-width="1.5" opacity="0.4"/>
            <circle cx="0" cy="0" r="30" fill="none" stroke="${accentColor}" stroke-width="1" opacity="0.3"/>`,
    
    review: `<path d="M -25,-10 L 0,20 L 25,-10 L 15,-10 L 15,-25 L -15,-25 L -15,-10 Z" fill="none" stroke="${accentColor}" stroke-width="1.5" opacity="0.4"/>`,
    
    logo: `<rect x="-30" y="-30" width="60" height="60" rx="8" fill="none" stroke="${accentColor}" stroke-width="2" opacity="0.4"/>
           <text x="0" y="10" font-family="Playfair, serif" font-size="24" font-weight="700" fill="${accentColor}" text-anchor="middle" opacity="0.5">IVY</text>`
  };
  
  const iconSvg = icons[icon] || icons.service;
  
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
  
  <!-- Center icon -->
  <g transform="translate(${width/2}, ${height/2 - 60})">
    ${iconSvg}
  </g>
  
  <!-- Title text -->
  <text x="${width/2}" y="${height/2 + 20}" 
        font-family="'Playfair', Georgia, serif" 
        font-size="${width > 600 ? 36 : 24}" 
        font-weight="700"
        fill="${textColor}" 
        text-anchor="middle"
        letter-spacing="2">${title}</text>
  
  <!-- Subtitle text -->
  <text x="${width/2}" y="${height/2 + (width > 600 ? 55 : 45)}" 
        font-family="'Futura', 'Montserrat', sans-serif" 
        font-size="${width > 600 ? 16 : 12}" 
        font-weight="300"
        fill="${textColor}" 
        text-anchor="middle"
        opacity="0.6"
        letter-spacing="3">${subtitle}</text>
  
  <!-- Bottom accent -->
  <line x1="${width/2 - 60}" y1="${height/2 + (width > 600 ? 80 : 65)}" 
        x2="${width/2 + 60}" y2="${height/2 + (width > 600 ? 80 : 65)}" 
        stroke="${accentColor}" stroke-width="1" opacity="0.4"/>
</svg>`;
}

// Placeholder configurations
const placeholderTypes = {
  // Service hero images (1200x600)
  'services-hero': {
    pattern: /-hero\.jpg$/,
    width: 1200,
    height: 600,
    title: 'IVY BEAUTY & SPA',
    subtitle: 'Coming Soon',
    icon: 'service'
  },
  
  // Service gallery images (800x600)
  'services-gallery': {
    pattern: /services\/[a-z-]+-\d+\.jpg$/,
    width: 800,
    height: 600,
    title: 'Service Image',
    subtitle: 'Coming Soon',
    icon: 'service'
  },
  
  // Generic placeholder
  'services-placeholder': {
    pattern: /placeholder\.jpg$/,
    width: 800,
    height: 600,
    title: 'IVY SPA',
    subtitle: 'Image Coming Soon',
    icon: 'service'
  },
  
  // Media logos (400x200)
  'media-logo': {
    pattern: /media\/.*-logo\.png$/,
    width: 400,
    height: 200,
    title: 'MEDIA',
    subtitle: 'Partner Logo',
    icon: 'media'
  },
  
  // Team photos (400x500)
  'team-photo': {
    pattern: /team\/.+\.jpg$/,
    width: 400,
    height: 500,
    title: 'TEAM',
    subtitle: 'Photo Coming Soon',
    icon: 'team'
  },
  
  // Blog images (800x450)
  'blog-image': {
    pattern: /blog\/.+\.jpg$/,
    width: 800,
    height: 450,
    title: 'BLOG',
    subtitle: 'Image Coming Soon',
    icon: 'blog'
  },
  
  // Avatar images (200x200)
  'avatar': {
    pattern: /avatars\/.+\.jpg$/,
    width: 200,
    height: 200,
    title: 'USER',
    subtitle: '',
    icon: 'team'
  },
  
  // Logo images (300x100)
  'logo': {
    pattern: /logo.*\.png$/,
    width: 300,
    height: 100,
    title: '',
    subtitle: '',
    icon: 'logo'
  },
  
  // Review images (600x400)
  'review': {
    pattern: /reviews\/.+\.jpg$/,
    width: 600,
    height: 400,
    title: 'REVIEW',
    subtitle: 'Photo Coming Soon',
    icon: 'review'
  },
  
  // Video thumbnails (640x360)
  'video': {
    pattern: /videos\/.+\.jpg$/,
    width: 640,
    height: 360,
    title: 'VIDEO',
    subtitle: 'Thumbnail Coming Soon',
    icon: 'video'
  }
};

// Determine placeholder type
function getPlaceholderType(imagePath) {
  for (const [type, config] of Object.entries(placeholderTypes)) {
    if (config.pattern.test(imagePath)) {
      return config;
    }
  }
  // Default
  return {
    width: 800,
    height: 600,
    title: 'IVY SPA',
    subtitle: 'Coming Soon',
    icon: 'service'
  };
}

// Create placeholder image
function createPlaceholder(imagePath) {
  const fullPath = path.join(WEBSITE_ROOT, imagePath);
  const dir = path.dirname(fullPath);
  
  // Create directory if needed
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  
  // Get placeholder type config
  const config = getPlaceholderType(imagePath);
  
  // Add brand colors
  const svgConfig = {
    ...config,
    bgColor: '#FFFAFB',
    accentColor: '#0ABAB5',
    textColor: '#2B2C28'
  };
  
  // Generate SVG
  const svg = generateSVG(svgConfig);
  
  // Save file
  fs.writeFileSync(fullPath, svg, 'utf8');
  
  return config;
}

// Main function
function createAllPlaceholders() {
  console.log(`\n${colors.cyan}╔════════════════════════════════════════════════════════╗${colors.reset}`);
  console.log(`${colors.cyan}║  Creating ALL Missing Placeholder Images              ║${colors.reset}`);
  console.log(`${colors.cyan}╚════════════════════════════════════════════════════════╝${colors.reset}\n`);
  
  // Load missing images report
  const reportPath = path.join(__dirname, 'docs', 'MISSING-IMAGES-REPORT.json');
  
  if (!fs.existsSync(reportPath)) {
    console.log(`${colors.yellow}⚠ Report not found. Run: node find-missing-images.js first${colors.reset}\n`);
    return;
  }
  
  const report = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
  const missingImages = report.missing;
  
  console.log(`${colors.yellow}Found ${missingImages.length} missing images${colors.reset}\n`);
  
  let created = 0;
  const byType = {};
  
  for (const { path: imagePath } of missingImages) {
    // Skip template placeholders
    if (imagePath.includes('[SERVICE_ID]')) {
      continue;
    }
    
    try {
      const config = createPlaceholder(imagePath);
      const type = `${config.width}x${config.height}`;
      
      if (!byType[type]) byType[type] = 0;
      byType[type]++;
      
      created++;
      
      const filename = path.basename(imagePath);
      console.log(`  ${colors.green}✓${colors.reset} ${filename.padEnd(45)} ${colors.cyan}${type}${colors.reset}`);
      
    } catch (err) {
      console.log(`  ${colors.yellow}⚠${colors.reset} ${imagePath} - ${err.message}`);
    }
  }
  
  console.log(`\n${colors.cyan}═══════════════════════════════════════════════════════${colors.reset}`);
  console.log(`${colors.green}✓ Created ${created} placeholder images${colors.reset}\n`);
  
  console.log(`${colors.cyan}By Type:${colors.reset}`);
  for (const [type, count] of Object.entries(byType)) {
    console.log(`  ${type}: ${count} images`);
  }
  
  console.log(`\n${colors.yellow}Next Steps:${colors.reset}`);
  console.log(`  1. Refresh browser (Ctrl + Shift + R)`);
  console.log(`  2. Check console - should see 0 image 404 errors`);
  console.log(`  3. Replace placeholders with real images gradually\n`);
}

// Run
createAllPlaceholders();
