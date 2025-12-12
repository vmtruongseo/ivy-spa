
import { getPayloadClient } from '../lib/payload';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

// Load .env.local if it exists
const envPath = path.resolve(process.cwd(), '.env.local');
if (fs.existsSync(envPath)) {
  console.log('Loading .env.local...');
  dotenv.config({ path: envPath });
} else {
    console.log('.env.local not found');
}

async function checkMenu() {
  const payload = await getPayloadClient();
  
  const menus = await payload.find({
    collection: 'navigation',
    limit: 100,
    locale: 'all',
  });

  console.log(`Found ${menus.docs.length} menus.`);

  menus.docs.forEach((menu: any) => {
    console.log('--------------------------------');
    console.log('Title:', menu.title);
    console.log('ID:', menu.id);
    console.log('Location:', menu.location);
    console.log('Items Count:', menu.items?.length);
    console.log('Item Types:', menu.items?.map((i: any) => i.type).join(', '));
  });

  const specificMenu = await payload.find({
    collection: 'navigation',
    where: { title: { contains: 'Main Header Menu' } },
    locale: 'all',
  });

  if (specificMenu.docs.length > 0) {
    console.log('!!! FOUND MENU WITH TITLE "Main Header Menu" !!!');
    console.log('ID:', specificMenu.docs[0].id);
  }
  
  process.exit(0);
}

checkMenu();
