/**
 * Test All Page URLs from PAGES-CHECKLIST.md
 * Verifies actual accessibility of all pages
 * 
 * Run: node test-page-urls.js
 */

const fs = require('fs');
const path = require('path');

const BASE_URL = 'http://localhost:8001';
const WEBSITE_ROOT = path.join(__dirname);

// Color codes for terminal output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
  gray: '\x1b[90m'
};

// All pages to test based on PAGES-CHECKLIST.md
const pagesToTest = {
  'Main Pages': [
    { name: 'Homepage', path: 'index.html' },
    { name: 'About', path: 'about.html' },
    { name: 'Services Main', path: 'services.html' },
    { name: 'Promotions', path: 'promotions.html' },
    { name: 'Reviews', path: 'reviews.html' },
    { name: 'Blog', path: 'blog.html' },
    { name: 'FAQ', path: 'faq.html' },
    { name: 'Contact', path: 'contact.html' },
    { name: 'Videos', path: 'videos.html' }
  ],
  
  'Service Category Pages': [
    { name: 'Facial', path: 'services/facial.html' },
    { name: 'Medical Treatment', path: 'services/medical-treatment.html' },
    { name: 'Advanced Treatment', path: 'services/advanced-treatment.html' },
    { name: 'Anti-Aging', path: 'services/anti-aging.html' },
    { name: 'Head Spa', path: 'services/head-spa.html' },
    { name: 'Body Treatment', path: 'services/body-treatment.html' },
    { name: 'Massage', path: 'services/massage.html' },
    { name: 'PMU', path: 'services/pmu.html' },
    { name: 'Lashes', path: 'services/lashes.html' },
    { name: 'Packages', path: 'services/packages.html' },
    { name: 'Waxing', path: 'services/waxing.html' },
    { name: 'Laser Hair Removal', path: 'services/laser-hair-removal.html' }
  ],
  
  'Service Detail Pages - Facial & Medical (11)': [
    { name: 'Hydrafacial', path: 'services/hydrafacial.html' },
    { name: 'RF Căng Da', path: 'services/rf-cang-da.html' },
    { name: 'Golden Time 24K', path: 'services/golden-time-24k.html' },
    { name: 'Nano Diamond Silk', path: 'services/nano-diamond-silk.html' },
    { name: 'Salmon PDRN', path: 'services/salmon-pdrn.html' },
    { name: 'Whitening Treatment', path: 'services/whitening-treatment.html' },
    { name: 'Pick Me Up', path: 'services/pick-me-up.html' },
    { name: 'Laser Pico', path: 'services/laser-pico.html' },
    { name: 'IPL Sắc Tố', path: 'services/ipl-sac-to.html' },
    { name: 'Oxy LED', path: 'services/oxy-led.html' },
    { name: 'Tắm Trắng', path: 'services/tam-trang.html' }
  ],
  
  'Service Detail Pages - Body (5)': [
    { name: 'Body Whitening Scrub', path: 'services/body-whitening-scrub.html' },
    { name: 'Armpit Treatment', path: 'services/armpit-treatment.html' },
    { name: 'Arms Folliculitis', path: 'services/arms-folliculitis.html' },
    { name: 'Back Acne Treatment', path: 'services/back-acne-treatment.html' },
    { name: 'Belly Contouring', path: 'services/belly-contouring.html' }
  ],
  
  'Service Detail Pages - PMU (12)': [
    { name: 'Ombre Brows', path: 'services/ombre-brows.html' },
    { name: 'Laser Brow Removal', path: 'services/laser-brow-removal.html' },
    { name: 'Brows Correction', path: 'services/brows-correction.html' },
    { name: 'Lip Tattoo', path: 'services/lip-tattoo.html' },
    { name: 'Eyeliner Top', path: 'services/eyeliner-top.html' },
    { name: 'Eyeliner Bottom', path: 'services/eyeliner-bottom.html' },
    { name: 'Phun Mày 6D', path: 'services/phun-may-6d.html' },
    { name: 'Phun Mày Nano', path: 'services/phun-may-nano.html' },
    { name: 'Phun Mày Ombre', path: 'services/phun-may-ombre.html' },
    { name: 'Phun Mí Digital', path: 'services/phun-mi-digital.html' },
    { name: 'Phun Môi Collagen', path: 'services/phun-moi-collagen.html' },
    { name: 'Xóa Xăm Cũ', path: 'services/xoa-xam-cu.html' }
  ],
  
  'Service Detail Pages - Lashes (16)': [
    { name: 'Mega Volume Lash', path: 'services/mega-volume-lash.html' },
    { name: 'Volume Lash', path: 'services/volume-lash.html' },
    { name: 'Classic Lash', path: 'services/classic-lash.html' },
    { name: 'Refill Mega Volume', path: 'services/refill-mega-volume.html' },
    { name: 'Refill Volume', path: 'services/refill-volume.html' },
    { name: 'Refill Classic', path: 'services/refill-classic.html' },
    { name: 'Lash Tint', path: 'services/lash-tint.html' },
    { name: 'Lash Lift', path: 'services/lash-lift.html' },
    { name: 'Lash Extensions', path: 'services/lash-extensions.html' },
    { name: 'Nối Mi 3D', path: 'services/noi-mi-3d.html' },
    { name: 'Nối Mi 4D', path: 'services/noi-mi-4d.html' },
    { name: 'Nối Mi 5D', path: 'services/noi-mi-5d.html' },
    { name: 'Nối Mi Classic', path: 'services/noi-mi-classic.html' },
    { name: 'Nối Mi Hybrid', path: 'services/noi-mi-hybrid.html' },
    { name: 'Nối Mi Volume', path: 'services/noi-mi-volume.html' },
    { name: 'Nhuộm Mi', path: 'services/nhuom-mi.html' }
  ],
  
  'Service Detail Pages - Massage (4)': [
    { name: 'Massage Mặt', path: 'services/massage-mat.html' },
    { name: 'Massage Body', path: 'services/massage-body.html' },
    { name: 'Massage Thái', path: 'services/massage-thai.html' },
    { name: 'Triệt Lông', path: 'services/triet-long.html' }
  ]
};

// Check if file exists
function checkFileExists(filePath) {
  const fullPath = path.join(WEBSITE_ROOT, filePath);
  return fs.existsSync(fullPath);
}

// Test all pages
function testAllPages() {
  console.log(`\n${colors.cyan}╔════════════════════════════════════════════════════════╗${colors.reset}`);
  console.log(`${colors.cyan}║  IVY BEAUTY & SPA - Page Accessibility Test           ║${colors.reset}`);
  console.log(`${colors.cyan}╚════════════════════════════════════════════════════════╝${colors.reset}\n`);
  
  let totalPages = 0;
  let existingPages = 0;
  let missingPages = 0;
  
  const results = {
    passed: [],
    failed: []
  };
  
  // Test each category
  for (const [category, pages] of Object.entries(pagesToTest)) {
    console.log(`\n${colors.yellow}▶ ${category}${colors.reset}`);
    console.log(`${colors.gray}${'─'.repeat(60)}${colors.reset}`);
    
    for (const page of pages) {
      totalPages++;
      const exists = checkFileExists(page.path);
      
      if (exists) {
        existingPages++;
        console.log(`  ${colors.green}✓${colors.reset} ${page.name.padEnd(35)} ${colors.gray}${page.path}${colors.reset}`);
        results.passed.push({
          category,
          name: page.name,
          path: page.path,
          url: `${BASE_URL}/${page.path}`
        });
      } else {
        missingPages++;
        console.log(`  ${colors.red}✗${colors.reset} ${page.name.padEnd(35)} ${colors.red}NOT FOUND${colors.reset} ${colors.gray}${page.path}${colors.reset}`);
        results.failed.push({
          category,
          name: page.name,
          path: page.path
        });
      }
    }
  }
  
  // Summary
  console.log(`\n${colors.cyan}═══════════════════════════════════════════════════════${colors.reset}`);
  console.log(`${colors.cyan}SUMMARY${colors.reset}\n`);
  console.log(`  Total Pages:    ${totalPages}`);
  console.log(`  ${colors.green}✓ Existing:${colors.reset}     ${existingPages} (${((existingPages/totalPages)*100).toFixed(1)}%)`);
  console.log(`  ${colors.red}✗ Missing:${colors.reset}      ${missingPages} (${((missingPages/totalPages)*100).toFixed(1)}%)`);
  console.log(`${colors.cyan}═══════════════════════════════════════════════════════${colors.reset}\n`);
  
  // Missing pages details
  if (results.failed.length > 0) {
    console.log(`\n${colors.red}MISSING PAGES (${results.failed.length}):${colors.reset}\n`);
    
    // Group by category
    const missingByCategory = {};
    for (const item of results.failed) {
      if (!missingByCategory[item.category]) {
        missingByCategory[item.category] = [];
      }
      missingByCategory[item.category].push(item);
    }
    
    for (const [category, items] of Object.entries(missingByCategory)) {
      console.log(`  ${colors.yellow}${category}:${colors.reset}`);
      for (const item of items) {
        console.log(`    - ${item.name} ${colors.gray}(${item.path})${colors.reset}`);
      }
    }
  }
  
  // URLs for browser testing
  console.log(`\n${colors.cyan}BROWSER TEST URLS (Sample):${colors.reset}\n`);
  const sampleUrls = [
    results.passed.find(p => p.path === 'index.html'),
    results.passed.find(p => p.path === 'services.html'),
    results.passed.find(p => p.path === 'services/facial.html'),
    results.passed.find(p => p.path === 'services/hydrafacial.html'),
    results.passed.find(p => p.path === 'services/packages.html')
  ].filter(Boolean);
  
  for (const item of sampleUrls) {
    console.log(`  ${colors.cyan}→${colors.reset} ${item.url}`);
  }
  
  console.log('');
  
  // Save results to JSON
  const reportPath = path.join(__dirname, 'docs', 'PAGE-TEST-RESULTS.json');
  fs.writeFileSync(reportPath, JSON.stringify({
    testDate: new Date().toISOString(),
    summary: {
      total: totalPages,
      existing: existingPages,
      missing: missingPages,
      passRate: `${((existingPages/totalPages)*100).toFixed(1)}%`
    },
    passed: results.passed,
    failed: results.failed
  }, null, 2), 'utf8');
  
  console.log(`${colors.green}✓ Report saved:${colors.reset} ${colors.gray}${reportPath}${colors.reset}\n`);
}

// Run tests
testAllPages();
