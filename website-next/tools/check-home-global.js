
import { MongoClient } from 'mongodb';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load env from one level up (root)
dotenv.config({ path: join(__dirname, '../.env.local') });
if (!process.env.DATABASE_URI) {
    dotenv.config({ path: join(__dirname, '../.env') });
}

async function checkHomeGlobal() {
    const uri = process.env.DATABASE_URI;
    if (!uri) {
        console.error('No DATABASE_URI found.');
        process.exit(1);
    }

    const client = new MongoClient(uri);
    try {
        await client.connect();
        const db = client.db();
        const collection = db.collection('globals');

        const docs = await collection.find({ globalType: 'home-page' }).toArray();

        console.log(`Found ${docs.length} 'home-page' globals.`);

        docs.forEach(doc => {
            console.log(`ID: ${doc._id}`);
            if (doc.heroSlides) {
                console.log(`Hero Slides Count: ${doc.heroSlides.length}`);
                console.log(JSON.stringify(doc.heroSlides, null, 2));
            } else {
                console.log('No heroSlides field found.');
            }
        });

    } catch (e) {
        console.error(e);
    } finally {
        await client.close();
    }
}

checkHomeGlobal();
