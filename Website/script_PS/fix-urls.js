const fs = require('fs');
const path = require('path');

// Configuration
const servicesFolder = 'C:\\Khach hang\\IVY spa\\Website\\services';
const categoryPages = [
    'facial.html', 'medical-treatment.html', 'advanced-treatment.html',
    'anti-aging.html', 'head-spa.html', 'body-treatment.html',
    'massage.html', 'pmu.html', 'lashes.html', 'packages.html',
    'waxing.html', 'laser-hair-removal.html', 'medical-aesthetic.html',
    'permanent-makeup.html', 'facial-care.html', 'skin-treatment.html',
    'body-care.html'
];

console.log('🔧 Fixing service detail page URLs...\n');

// Get all HTML files
const files = fs.readdirSync(servicesFolder)
    .filter(f => f.endsWith('.html'))
    .filter(f => !categoryPages.includes(f))
    .filter(f => !f.startsWith('_'))
    .filter(f => f !== '.html');

console.log(`Found ${files.length} service detail files\n`);

let fixedCount = 0;

files.forEach(filename => {
    try {
        const filePath = path.join(servicesFolder, filename);
        let content = fs.readFileSync(filePath, 'utf8');
        const originalContent = content;
        
        // Fix breadcrumb category links
        // Pattern: href="facial.html" class="breadcrumb-link"
        // Replace with: href="services/facial.html" class="breadcrumb-link"
        
        const pattern = /(<a href=")([a-z-]+\.html)(" class="breadcrumb-link">)/g;
        
        content = content.replace(pattern, (match, prefix, filename, suffix) => {
            // Only fix if it's a category page
            if (categoryPages.includes(filename)) {
                return `${prefix}services/${filename}${suffix}`;
            }
            return match;
        });
        
        // Save if changed
        if (content !== originalContent) {
            fs.writeFileSync(filePath, content, 'utf8');
            console.log(`✓ Fixed: ${filename}`);
            fixedCount++;
        }
        
    } catch (error) {
        console.log(`✗ Error fixing ${filename}:`, error.message);
    }
});

console.log(`\n${'='.repeat(50)}`);
console.log(`✓ Fixed ${fixedCount}/${files.length} files`);
console.log(`${'='.repeat(50)}\n`);
