
import { getPayloadClient } from '../lib/payload';
import config from '../payload.config';
import path from 'path';
import fs from 'fs';

async function verifyData() {
  const payload = await getPayloadClient();

  // 1. Check Services
  const servicesPath = path.resolve(__dirname, '../../Website/assets/data/services.json');
  if (!fs.existsSync(servicesPath)) {
    console.error(`File not found: ${servicesPath}`);
    return;
  }
  
  const servicesData = JSON.parse(fs.readFileSync(servicesPath, 'utf-8'));
  const jsonServicesCount = servicesData.services ? servicesData.services.length : 0;

  const dbServices = await payload.find({
    collection: 'services',
    limit: 0, // get count
  });

  console.log(`JSON Services: ${jsonServicesCount}`);
  console.log(`DB Services: ${dbServices.totalDocs}`);

  if (dbServices.totalDocs === 0 && jsonServicesCount > 0) {
      console.log("⚠️ Database is empty for Services. Need to import.");
  } else if (dbServices.totalDocs !== jsonServicesCount) {
      console.log("⚠️ Mismatch in Services count.");
  } else {
      console.log("✅ Services count matches.");
  }

  // Check one service for content
  if (dbServices.totalDocs > 0) {
      const sample = dbServices.docs[0];
      console.log("Sample Service:", sample.name);
      // Check if description is Lexical
      const desc = sample.description;
      if (desc && typeof desc === 'object' && (desc as any).root) {
          console.log("✅ Sample description is Lexical.");
      } else {
          console.log("❌ Sample description is NOT Lexical:", typeof desc);
      }
  }

  process.exit(0);
}

verifyData();
