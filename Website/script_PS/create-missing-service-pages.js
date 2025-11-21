const fs = require('fs');
const path = require('path');

// Load services.json
const servicesJson = JSON.parse(fs.readFileSync('assets/data/services.json', 'utf8'));
const services = servicesJson.services;

// Get existing service HTML files
const servicesDir = path.join(__dirname, 'services');
const existingFiles = fs.readdirSync(servicesDir)
    .filter(f => f.endsWith('.html') && !f.startsWith('_'))
    .map(f => f.replace('.html', ''));

console.log(`📊 Total services in JSON: ${services.length}`);
console.log(`📄 Existing HTML files: ${existingFiles.length}\n`);

// Find missing files
const missingServices = services.filter(service => {
    const serviceId = service.slug || service.id;
    return !existingFiles.includes(serviceId);
});

console.log(`🔍 Missing service pages: ${missingServices.length}\n`);

if (missingServices.length === 0) {
    console.log('✅ All services have HTML pages!');
    process.exit(0);
}

// Read template
const templatePath = path.join(servicesDir, '_service-detail-template.html');
if (!fs.existsSync(templatePath)) {
    console.error('❌ Template file not found: _service-detail-template.html');
    process.exit(1);
}

let template = fs.readFileSync(templatePath, 'utf8');

// Create missing pages
let createdCount = 0;

missingServices.forEach(service => {
    const serviceId = service.slug || service.id;
    const serviceName = service.name?.vi || service.name?.en || service.name || serviceId;
    const categoryId = service.categoryId || 'services';
    
    // Replace template placeholders
    let content = template
        .replace(/\[SERVICE_ID\]/g, serviceId)
        .replace(/\[SERVICE_NAME\]/g, serviceName)
        .replace(/\[CATEGORY_ID\]/g, categoryId);
    
    // Write file
    const filePath = path.join(servicesDir, `${serviceId}.html`);
    fs.writeFileSync(filePath, content, 'utf8');
    
    console.log(`✓ Created: ${serviceId}.html (${serviceName})`);
    createdCount++;
});

console.log(`\n✅ Created ${createdCount} new service pages!`);
console.log('\n📋 List of created services:');
missingServices.forEach(service => {
    const serviceId = service.slug || service.id;
    const serviceName = service.name?.vi || service.name?.en || service.name || serviceId;
    console.log(`   - ${serviceId}.html → ${serviceName}`);
});
