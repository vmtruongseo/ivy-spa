/**
 * Test Individual Service Page - Find 404 Errors
 * Opens browser dev tools simulation to detect missing resources
 * 
 * Run: node test-service-page-404.js [service-slug]
 */

const fs = require('fs');
const path = require('path');

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
  gray: '\x1b[90m'
};

// Get service slug from command line or use default
const serviceSlug = process.argv[2] || 'hydrafacial';
const servicePath = path.join(__dirname, 'services', `${serviceSlug}.html`);

console.log(`\n${colors.cyan}╔════════════════════════════════════════════════════════╗${colors.reset}`);
console.log(`${colors.cyan}║  Testing Service Page: ${serviceSlug.padEnd(30)}║${colors.reset}`);
console.log(`${colors.cyan}╚════════════════════════════════════════════════════════╝${colors.reset}\n`);

// Check if file exists
if (!fs.existsSync(servicePath)) {
  console.log(`${colors.red}✗ File not found: ${servicePath}${colors.reset}\n`);
  process.exit(1);
}

// Read HTML file
const html = fs.readFileSync(servicePath, 'utf8');

// Extract all resource references
const resources = {
  css: [],
  js: [],
  images: [],
  components: [],
  data: []
};

// CSS files
const cssPattern = /<link[^>]+href=["']([^"']+\.css)["']/gi;
let match;
while ((match = cssPattern.exec(html)) !== null) {
  resources.css.push(match[1]);
}

// JS files
const jsPattern = /<script[^>]+src=["']([^"']+\.js)["']/gi;
while ((match = jsPattern.exec(html)) !== null) {
  resources.js.push(match[1]);
}

// Images (inline in HTML)
const imgPattern = /<img[^>]+src=["']([^"']+)["']/gi;
while ((match = imgPattern.exec(html)) !== null) {
  if (!match[1].startsWith('http') && !match[1].startsWith('data:')) {
    resources.images.push(match[1]);
  }
}

// Background images
const bgPattern = /background-image:\s*url\(["']?([^"')]+)["']?\)/gi;
while ((match = bgPattern.exec(html)) !== null) {
  if (!match[1].startsWith('http') && !match[1].startsWith('data:')) {
    resources.images.push(match[1]);
  }
}

// Component includes (fetch calls)
const componentPattern = /fetch\(['"`]([^'"`]+\.html)['"`]\)/gi;
while ((match = componentPattern.exec(html)) !== null) {
  resources.components.push(match[1]);
}

// Data files (services.json, i18n)
const dataPattern = /fetch\(['"`]([^'"`]+\.json)['"`]\)/gi;
while ((match = dataPattern.exec(html)) !== null) {
  resources.data.push(match[1]);
}

// Check each resource
function checkResource(resourcePath, baseDir = __dirname) {
  // Handle relative paths from services/ folder
  if (resourcePath.startsWith('../')) {
    resourcePath = resourcePath.substring(3);
  }
  
  const fullPath = path.join(baseDir, resourcePath);
  return fs.existsSync(fullPath);
}

// Test results
const results = {
  css: { total: 0, missing: [] },
  js: { total: 0, missing: [] },
  images: { total: 0, missing: [] },
  components: { total: 0, missing: [] },
  data: { total: 0, missing: [] }
};

// Test CSS
console.log(`${colors.yellow}CSS Files (${resources.css.length}):${colors.reset}`);
for (const css of resources.css) {
  results.css.total++;
  const exists = checkResource(css);
  if (exists) {
    console.log(`  ${colors.green}✓${colors.reset} ${css}`);
  } else {
    console.log(`  ${colors.red}✗${colors.reset} ${css}`);
    results.css.missing.push(css);
  }
}

// Test JS
console.log(`\n${colors.yellow}JavaScript Files (${resources.js.length}):${colors.reset}`);
for (const js of resources.js) {
  results.js.total++;
  const exists = checkResource(js);
  if (exists) {
    console.log(`  ${colors.green}✓${colors.reset} ${js}`);
  } else {
    console.log(`  ${colors.red}✗${colors.reset} ${js}`);
    results.js.missing.push(js);
  }
}

// Test Images
console.log(`\n${colors.yellow}Images (${resources.images.length}):${colors.reset}`);
for (const img of resources.images) {
  results.images.total++;
  const exists = checkResource(img);
  if (exists) {
    console.log(`  ${colors.green}✓${colors.reset} ${img}`);
  } else {
    console.log(`  ${colors.red}✗${colors.reset} ${img}`);
    results.images.missing.push(img);
  }
}

// Test Components
console.log(`\n${colors.yellow}Component Files (${resources.components.length}):${colors.reset}`);
for (const component of resources.components) {
  results.components.total++;
  const exists = checkResource(component);
  if (exists) {
    console.log(`  ${colors.green}✓${colors.reset} ${component}`);
  } else {
    console.log(`  ${colors.red}✗${colors.reset} ${component}`);
    results.components.missing.push(component);
  }
}

// Test Data
console.log(`\n${colors.yellow}Data Files (${resources.data.length}):${colors.reset}`);
for (const data of resources.data) {
  results.data.total++;
  const exists = checkResource(data);
  if (exists) {
    console.log(`  ${colors.green}✓${colors.reset} ${data}`);
  } else {
    console.log(`  ${colors.red}✗${colors.reset} ${data}`);
    results.data.missing.push(data);
  }
}

// Summary
const totalResources = Object.values(results).reduce((sum, r) => sum + r.total, 0);
const totalMissing = Object.values(results).reduce((sum, r) => sum + r.missing.length, 0);

console.log(`\n${colors.cyan}═══════════════════════════════════════════════════════${colors.reset}`);
console.log(`${colors.cyan}SUMMARY${colors.reset}\n`);
console.log(`  Total Resources:     ${totalResources}`);
console.log(`  ${colors.green}✓ Found:${colors.reset}             ${totalResources - totalMissing}`);
console.log(`  ${colors.red}✗ Missing (404):${colors.reset}     ${totalMissing}`);
console.log(`${colors.cyan}═══════════════════════════════════════════════════════${colors.reset}\n`);

// Show missing by type
if (totalMissing > 0) {
  console.log(`${colors.red}MISSING RESOURCES (will cause 404):${colors.reset}\n`);
  
  if (results.css.missing.length > 0) {
    console.log(`  ${colors.yellow}CSS Files (${results.css.missing.length}):${colors.reset}`);
    results.css.missing.forEach(f => console.log(`    - ${f}`));
  }
  
  if (results.js.missing.length > 0) {
    console.log(`\n  ${colors.yellow}JavaScript Files (${results.js.missing.length}):${colors.reset}`);
    results.js.missing.forEach(f => console.log(`    - ${f}`));
  }
  
  if (results.images.missing.length > 0) {
    console.log(`\n  ${colors.yellow}Images (${results.images.missing.length}):${colors.reset}`);
    results.images.missing.forEach(f => console.log(`    - ${f}`));
  }
  
  if (results.components.missing.length > 0) {
    console.log(`\n  ${colors.yellow}Components (${results.components.missing.length}):${colors.reset}`);
    results.components.missing.forEach(f => console.log(`    - ${f}`));
  }
  
  if (results.data.missing.length > 0) {
    console.log(`\n  ${colors.yellow}Data Files (${results.data.missing.length}):${colors.reset}`);
    results.data.missing.forEach(f => console.log(`    - ${f}`));
  }
  
  console.log('');
}

// Suggest fixes
if (totalMissing > 0) {
  console.log(`${colors.yellow}SUGGESTED FIXES:${colors.reset}\n`);
  
  if (results.images.missing.length > 0) {
    console.log(`  1. Run placeholder generator:`);
    console.log(`     ${colors.cyan}node create-all-placeholders.js${colors.reset}\n`);
  }
  
  if (results.components.missing.length > 0) {
    console.log(`  2. Check component paths in HTML`);
    console.log(`     ${colors.gray}Components should be in ../components/ folder${colors.reset}\n`);
  }
  
  if (results.data.missing.length > 0) {
    console.log(`  3. Check data file paths`);
    console.log(`     ${colors.gray}Data files should be in ../assets/data/ folder${colors.reset}\n`);
  }
}

// Browser test instructions
console.log(`${colors.cyan}BROWSER TEST:${colors.reset}`);
console.log(`  Open: ${colors.cyan}http://localhost:8001/services/${serviceSlug}.html${colors.reset}`);
console.log(`  Press: F12 → Console tab`);
console.log(`  Look for: ${colors.red}404 (Not Found)${colors.reset} errors\n`);

// Exit code
process.exit(totalMissing > 0 ? 1 : 0);
