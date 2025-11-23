
import path from 'path';
import fs from 'fs';

const readJson = (filename: string) => {
  const filePath = path.resolve(__dirname, '../../../Website/assets/data', filename);
  if (!fs.existsSync(filePath)) {
    console.warn(`File not found: ${filePath}`);
    return null;
  }
  const content = fs.readFileSync(filePath, 'utf-8').replace(/^\uFEFF/, '');
  return JSON.parse(content);
};

const checkData = () => {
  const servicesData = readJson('services.json');
  if (!servicesData) return;

  const categoryIds = new Set(servicesData.categories.map((c: any) => c.id));
  console.log('Category IDs:', Array.from(categoryIds));

  const services = servicesData.services;
  const missingCategories = new Set();

  services.forEach((s: any) => {
    if (!categoryIds.has(s.categoryId)) {
      missingCategories.add(s.categoryId);
      console.log(`Service '${s.name.en}' (ID: ${s.id}) has missing categoryId: '${s.categoryId}'`);
    }
  });

  if (missingCategories.size === 0) {
    console.log('All services have valid category IDs.');
  } else {
    console.error('Missing Categories:', Array.from(missingCategories));
  }
};

checkData();
