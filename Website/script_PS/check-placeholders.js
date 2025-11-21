const fs = require('fs');

const data = JSON.parse(fs.readFileSync('assets/data/services.json', 'utf8'));

const placeholders = [
  'body-care', 'facial-care', 'lash-extensions', 'massage-thai', 'skin-treatment',
  'cham-soc-lao-hoa', 'cham-soc-mun', 'cham-soc-toan-than',
  'noi-mi-3d', 'noi-mi-4d', 'noi-mi-5d', 'noi-mi-classic', 'noi-mi-hybrid', 'noi-mi-volume'
];

console.log('=== CHECKING PLACEHOLDER FILES IN SERVICES.JSON ===\n');
console.log('File ID'.padEnd(30) + '| Category | Service');
console.log('-'.repeat(60));

placeholders.forEach(id => {
  const isCategory = data.categories.some(c => c.id === id);
  const isService = data.services.some(s => s.id === id);
  const type = isCategory ? '📁 CATEGORY' : (isService ? '📄 SERVICE' : '❓ NOT FOUND');
  console.log(`${id.padEnd(30)}| ${isCategory ? '✅' : '❌'.padEnd(8)} | ${isService ? '✅' : '❌'.padEnd(8)} → ${type}`);
});

// Get actual category and service info
console.log('\n=== DETAILED INFO ===\n');

placeholders.forEach(id => {
  const category = data.categories.find(c => c.id === id);
  const service = data.services.find(s => s.id === id);
  
  if (category) {
    console.log(`📁 ${id}: ${category.name.vi} (${category.name.en})`);
  } else if (service) {
    console.log(`📄 ${id}: ${service.name.vi} - Category: ${service.categoryId}`);
  } else {
    console.log(`❓ ${id}: NOT FOUND IN SERVICES.JSON`);
  }
});
