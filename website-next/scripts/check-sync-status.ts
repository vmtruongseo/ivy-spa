
import { MongoClient } from 'mongodb';

const LOCAL_URI = 'mongodb://localhost:27017/ivyspa-cms';
const ATLAS_URI = 'mongodb+srv://admin-ivy:Q9fyA9rNZ9WEWc98@ivy-spa.w7hyvvr.mongodb.net/ivyspa-cms?retryWrites=true&w=majority';

async function checkSync() {
    console.log('🔌 Connecting to databases...');

    const localClient = new MongoClient(LOCAL_URI);
    const atlasClient = new MongoClient(ATLAS_URI);

    try {
        await Promise.all([localClient.connect(), atlasClient.connect()]);
        console.log('✅ Connected.');

        const localDb = localClient.db();
        const atlasDb = atlasClient.db();

        // Get all collections from Local
        const localCollections = await localDb.listCollections().toArray();
        const atlasCollections = await atlasDb.listCollections().toArray();

        const atlasColNames = new Set(atlasCollections.map(c => c.name));

        console.log('\n📊 Sync Status (Local -> Atlas):');
        console.log('---------------------------------------------------');
        console.log('| Collection           | Local | Atlas | Status   |');
        console.log('---------------------------------------------------');

        let missingCount = 0;
        let mismatchCount = 0;

        for (const col of localCollections) {
            if (col.type !== 'collection') continue;
            const name = col.name;

            const localCount = await localDb.collection(name).countDocuments();
            let atlasCount = 0;
            let status = '✅ Synced';

            if (!atlasColNames.has(name)) {
                status = '❌ MISSING';
                missingCount++;
            } else {
                atlasCount = await atlasDb.collection(name).countDocuments();
                if (localCount !== atlasCount) {
                    status = '⚠️ Mismatch';
                    mismatchCount++;
                }
            }

            // Only show interesting items (non-zero or mismatch) to reduce noise
            if (localCount > 0 || atlasCount > 0) {
                console.log(`| ${name.padEnd(20)} | ${String(localCount).padEnd(5)} | ${String(atlasCount).padEnd(5)} | ${status} |`);
            }
        }
        console.log('---------------------------------------------------');
        console.log(`\nSummary: ${missingCount} Missing collections, ${mismatchCount} Count Mismatches.`);

        // Also list collections only in Atlas?
        // const localColNames = new Set(localCollections.map(c => c.name));
        // atlasCollections.forEach(c => {
        //    if (!localColNames.has(c.name)) console.log(`Atlas only: ${c.name}`);
        // });

    } catch (err) {
        console.error('❌ Error:', err);
    } finally {
        await Promise.all([localClient.close(), atlasClient.close()]);
    }
}

checkSync();
