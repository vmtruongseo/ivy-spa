/**
 * Fix ALL Breadcrumb URLs - Final Fix
 * Replace href="services/category.html" with href="category.html"
 * Because we're already IN /services/ folder!
 * 
 * Run: node fix-breadcrumb-final.js
 */

const fs = require('fs');
const path = require('path');

const SERVICES_DIR = path.join(__dirname, 'services');

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m'
};

console.log(`\n${colors.cyan}╔════════════════════════════════════════════════════════╗${colors.reset}`);
console.log(`${colors.cyan}║  Fix ALL Breadcrumb URLs - Final Pass                 ║${colors.reset}`);
console.log(`${colors.cyan}╚════════════════════════════════════════════════════════╝${colors.reset}\n`);

// Get all service detail HTML files
const files = fs.readdirSync(SERVICES_DIR)
  .filter(f => f.endsWith('.html') && !f.startsWith('_'));

console.log(`Found ${files.length} service detail pages\n`);

let fixed = 0;
let alreadyCorrect = 0;

for (const file of files) {
  const filePath = path.join(SERVICES_DIR, file);
  let content = fs.readFileSync(filePath, 'utf8');
  
  // Pattern: href="services/anything.html" in breadcrumb links
  const pattern = /(<a[^>]*href=")services\/([a-z-]+\.html)("[^>]*class="breadcrumb-link"[^>]*>)/g;
  
  const matches = content.match(pattern);
  
  if (matches && matches.length > 0) {
    // Replace all instances
    content = content.replace(pattern, '$1$2$3');
    fs.writeFileSync(filePath, content, 'utf8');
    
    console.log(`${colors.green}✓${colors.reset} Fixed: ${file} (${matches.length} link${matches.length > 1 ? 's' : ''})`);
    fixed++;
  } else {
    console.log(`${colors.yellow}○${colors.reset} Already correct: ${file}`);
    alreadyCorrect++;
  }
}

console.log(`\n${colors.cyan}═══════════════════════════════════════════════════════${colors.reset}`);
console.log(`${colors.green}✓ Fixed ${fixed} files${colors.reset}`);
console.log(`${colors.yellow}○ Already correct: ${alreadyCorrect} files${colors.reset}`);
console.log(`${colors.cyan}═══════════════════════════════════════════════════════${colors.reset}\n`);

console.log(`${colors.yellow}WHAT CHANGED:${colors.reset}`);
console.log(`  Before: href="services/facial.html"`);
console.log(`  After:  href="facial.html"`);
console.log(`  Reason: We're already in /services/ folder!\n`);

console.log(`${colors.cyan}TEST NOW:${colors.reset}`);
console.log(`  1. Open: http://localhost:8001/services/hydrafacial.html`);
console.log(`  2. Click breadcrumb "Chăm Sóc Da Mặt"`);
console.log(`  3. Should navigate to: /services/facial.html ✅`);
console.log(`  4. NOT: /services/services/facial.html ❌\n`);
