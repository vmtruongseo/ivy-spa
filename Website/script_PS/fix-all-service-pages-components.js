const fs = require('fs');
const path = require('path');

const servicesDir = path.join(__dirname, 'services');
const files = fs.readdirSync(servicesDir).filter(f => f.endsWith('.html'));

console.log(`Found ${files.length} service pages\n`);

let fixedCount = 0;

files.forEach(file => {
    const filePath = path.join(servicesDir, file);
    let content = fs.readFileSync(filePath, 'utf8');
    let modified = false;
    
    // Fix 1: detail-process.html → service-process.html
    if (content.includes("detail-process.html")) {
        content = content.replace(
            /detail-process\.html/g,
            'service-process.html'
        );
        modified = true;
    }
    
    // Fix 2: ../components/booking-cta.html → ../components/services/booking-cta.html
    if (content.includes("'../components/booking-cta.html'")) {
        content = content.replace(
            /'\.\.\/components\/booking-cta\.html'/g,
            "'../components/services/booking-cta.html'"
        );
        modified = true;
    }
    
    if (modified) {
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`✓ Fixed: ${file}`);
        fixedCount++;
    }
});

console.log(`\n✅ Fixed ${fixedCount} files`);
console.log(`✅ All component paths corrected!`);
