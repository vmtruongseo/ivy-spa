
import { MongoClient } from 'mongodb';

const LOCAL_URI = 'mongodb://localhost:27017/ivyspa-cms';

async function checkDuplicates() {
    const client = new MongoClient(LOCAL_URI);
    try {
        await client.connect();
        const db = client.db();

        console.log('Checking Categories for null/empty slugs...');
        const categories = await db.collection('categories').find({}).toArray();

        const slugMap = new Map();
        let nullSlugs = 0;

        categories.forEach(c => {
            const slug = c.slug;
            if (!slug) {
                nullSlugs++;
                console.log(`❌ Category [${c._id}] Name: "${JSON.stringify(c.name)}" has NO SLUG.`);
            } else {
                if (slugMap.has(slug)) {
                    console.log(`❌ Duplicate Slug "${slug}" found:`);
                    console.log(`   1. [${slugMap.get(slug)._id}] ${JSON.stringify(slugMap.get(slug).name)}`);
                    console.log(`   2. [${c._id}] ${JSON.stringify(c.name)}`);
                }
                slugMap.set(slug, c);
            }
        });

        console.log(`\nFound ${nullSlugs} categories with null/empty slug.`);

    } finally {
        await client.close();
    }
}

checkDuplicates();
