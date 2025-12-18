
import { MongoClient } from 'mongodb';

const LOCAL_URI = 'mongodb://localhost:27017/ivyspa-cms';

function slugify(text: string): string {
    return text.toString().toLowerCase()
        .replace(/\s+/g, '-')           // Replace spaces with -
        .replace(/[^\w\-]+/g, '')       // Remove all non-word chars
        .replace(/\-\-+/g, '-')         // Replace multiple - with single -
        .replace(/^-+/, '')             // Trim - from start
        .replace(/-+$/, '');            // Trim - from end
}

async function fixSlugs() {
    const client = new MongoClient(LOCAL_URI);
    try {
        await client.connect();
        const db = client.db();

        console.log('🔧 Fixing missing slugs in Categories...');
        const categories = await db.collection('categories').find({}).toArray();

        let fixedCount = 0;

        for (const cat of categories) {
            if (!cat.slug) {
                let name = 'category';
                if (typeof cat.name === 'string') name = cat.name;
                else if (cat.name?.en) name = cat.name.en;

                // Add ID suffix if needed to ensure uniqueness (basic check)
                const baseSlug = slugify(name);
                const slug = `${baseSlug}-${cat._id.toString().slice(-4)}`;

                console.log(`   - Fixing [${cat._id}]: "${name}" -> "${slug}"`);

                await db.collection('categories').updateOne(
                    { _id: cat._id },
                    { $set: { slug: slug } }
                );
                fixedCount++;
            }
        }

        console.log(`\n✅ Fixed ${fixedCount} categories.`);

    } finally {
        await client.close();
    }
}

fixSlugs();
