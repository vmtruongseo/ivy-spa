import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const jsonPath = path.join(__dirname, '../public/assets/data/services.json');

if (fs.existsSync(jsonPath)) {
    console.log(`Reading ${jsonPath}...`);
    let content = fs.readFileSync(jsonPath, 'utf8');
    
    // Replace all .jpg references in /assets/images/services/ with .svg
    // Regex: "/assets/images/services/([^"]+)\.jpg"
    const regex = /"\/assets\/images\/services\/([^"]+)\.jpg"/g;
    
    let count = 0;
    content = content.replace(regex, (match, id) => {
        count++;
        return `"/assets/images/services/${id}.svg"`;
    });
    
    if (count > 0) {
        fs.writeFileSync(jsonPath, content, 'utf8');
        console.log(`Updated ${count} references in services.json from .jpg to .svg`);
    } else {
        console.log('No .jpg references found in services.json');
    }
} else {
    console.log('services.json not found at expected path.');
}
