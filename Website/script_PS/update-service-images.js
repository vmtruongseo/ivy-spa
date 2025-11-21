const fs = require('fs');
const path = require('path');

// Load services.json
const servicesPath = path.join(__dirname, 'assets', 'data', 'services.json');
const services = JSON.parse(fs.readFileSync(servicesPath, 'utf8'));

// Load image mapping
const imageMappingPath = path.join(__dirname, 'update-service-images.json');
const imageMapping = JSON.parse(fs.readFileSync(imageMappingPath, 'utf8')).imageMapping;

let updatedCount = 0;
let notFoundServices = [];

// Update category images (high quality)
services.categories.forEach(category => {
    const oldImage = category.image;
    // Update to 1200x800 with q=85
    if (oldImage && oldImage.includes('unsplash.com')) {
        category.image = oldImage.replace(/w=800&h=600/, 'w=1200&h=800').replace(/q=80/, 'q=85');
        console.log(`✓ Updated category "${category.id}": ${category.image}`);
        updatedCount++;
    }
});

// Update service images
services.services.forEach(service => {
    const categoryId = service.categoryId;
    const serviceId = service.id;
    
    // Check if we have a specific image for this service
    if (imageMapping[categoryId] && imageMapping[categoryId][serviceId]) {
        service.image = imageMapping[categoryId][serviceId];
        console.log(`✓ Updated service "${serviceId}": ${service.image}`);
        updatedCount++;
    } 
    // If service has existing Unsplash image, upgrade quality
    else if (service.image && service.image.includes('unsplash.com')) {
        service.image = service.image.replace(/w=800&h=600/, 'w=1200&h=800').replace(/q=80/, 'q=85');
        console.log(`✓ Upgraded quality for "${serviceId}": ${service.image}`);
        updatedCount++;
    }
    // If no image, use category fallback
    else if (!service.image) {
        const categoryImage = services.categories.find(cat => cat.id === categoryId)?.image;
        if (categoryImage) {
            service.image = categoryImage;
            console.log(`⚠ Added fallback image for "${serviceId}" from category "${categoryId}"`);
            updatedCount++;
        } else {
            notFoundServices.push(serviceId);
            console.log(`✗ No image found for "${serviceId}"`);
        }
    }
});

// Save updated services.json
fs.writeFileSync(servicesPath, JSON.stringify(services, null, 2), 'utf8');

console.log('\n' + '='.repeat(60));
console.log(`✅ Successfully updated ${updatedCount} images`);
console.log(`📝 Total categories: ${services.categories.length}`);
console.log(`📝 Total services: ${services.services.length}`);

if (notFoundServices.length > 0) {
    console.log(`\n⚠ Services without images (${notFoundServices.length}):`);
    notFoundServices.forEach(id => console.log(`   - ${id}`));
}

console.log('='.repeat(60));
