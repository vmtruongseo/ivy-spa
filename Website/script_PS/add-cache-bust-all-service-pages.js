const fs = require('fs');
const path = require('path');

const servicesDir = path.join(__dirname, 'services');
const version = '2025-11-12';

console.log('🔄 Adding cache-busting version to all service page JS files...\n');

// Get all HTML files in services directory
const files = fs.readdirSync(servicesDir).filter(f => f.endsWith('.html'));

let updatedCount = 0;

files.forEach(file => {
    const filePath = path.join(servicesDir, file);
    let content = fs.readFileSync(filePath, 'utf8');
    
    // Check if already has version params
    if (content.includes('?v=2025-11-12')) {
        return; // Skip if already updated
    }
    
    // Add version to all script src paths
    const originalContent = content;
    content = content.replace(
        /'\.\.\/assets\/js\/([\w-]+\.js)'/g,
        `'../assets/js/$1?v=${version}'`
    );
    
    // Only write if changed
    if (content !== originalContent) {
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`✓ Updated: ${file}`);
        updatedCount++;
    }
});

console.log(`\n✅ Updated ${updatedCount} service pages with cache-busting version`);
