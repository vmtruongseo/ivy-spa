
import { MongoClient, ObjectId } from 'mongodb';

const LOCAL_URI = 'mongodb://localhost:27017/ivyspa-cms';
const ATLAS_URI = 'mongodb+srv://admin-ivy:Q9fyA9rNZ9WEWc98@ivy-spa.w7hyvvr.mongodb.net/ivyspa-cms?retryWrites=true&w=majority';

async function migrate() {
    console.log('🚀 Starting Full Migration (Local -> Atlas)...');

    const localClient = new MongoClient(LOCAL_URI);
    const atlasClient = new MongoClient(ATLAS_URI);

    try {
        await Promise.all([localClient.connect(), atlasClient.connect()]);
        console.log('✅ Connected to both databases.');

        const localDb = localClient.db();
        const atlasDb = atlasClient.db();

        const collections = await localDb.listCollections().toArray();

        for (const col of collections) {
            if (col.type !== 'collection') continue;
            const name = col.name;

            if (name.startsWith('system.')) continue;

            console.log(`\n📦 Processing collection: ${name}`);

            const docs = await localDb.collection(name).find({}).toArray();
            if (docs.length === 0) {
                console.log(`   - Skipping (Empty in Local)`);
                continue;
            }

            console.log(`   - Found ${docs.length} documents in Local. Syncing...`);

            try {
                const ops = docs.map(doc => ({
                    replaceOne: {
                        filter: { _id: doc._id },
                        replacement: doc,
                        upsert: true,
                    },
                }));

                // Bulk write in chunks of 500 to be safe
                const CHUNK_SIZE = 500;
                let syncedCount = 0;
                for (let i = 0; i < ops.length; i += CHUNK_SIZE) {
                    const chunk = ops.slice(i, i + CHUNK_SIZE);
                    const result = await atlasDb.collection(name).bulkWrite(chunk);
                    syncedCount += (result.modifiedCount + result.upsertedCount);
                    process.stdout.write('.');
                }
                console.log(`\n   - ✅ Synced ${syncedCount}/${docs.length} docs.`);
            } catch (colErr) {
                console.error(`\n   - ❌ Failed to sync collection ${name}:`, colErr);
            }
        }

        console.log('\n🎉 Migration Complete!');

    } catch (err) {
        console.error('❌ Migration Failed:', err);
    } finally {
        await Promise.all([localClient.close(), atlasClient.close()]);
    }
}

migrate();
