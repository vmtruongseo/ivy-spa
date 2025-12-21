/**
 * MongoDB Sync Script (Local -> Atlas)
 * Usage: node tools/sync-db.js <source_uri> <target_uri>
 * Example: node tools/sync-db.js mongodb://localhost/cms mongodb+srv://user:pass@cluster.mongodb.net/cms
 */

import { MongoClient } from 'mongodb';
import 'dotenv/config';

async function syncDB() {
    const args = process.argv.slice(2);
    const sourceUri = args[0] || process.env.DATABASE_URI; // Default to local from env if not passed
    const targetUri = args[1] || process.env.ATLAS_URI;

    if (!sourceUri || !targetUri) {
        console.error('❌ Error: Missing Connection URIs');
        console.error('Usage: node tools/sync-db.js <source_uri> <target_uri>');
        console.error('   OR set DATABASE_URI and ATLAS_URI in .env');
        console.log('Example: node tools/sync-db.js mongodb://localhost:27017/ivyspa-cms "mongodb+srv://user:pass@.../"');
        process.exit(1);
    }

    // Validate URIs simply
    if (targetUri.includes('...')) {
        console.error('❌ Error: It looks like you are using a placeholder "..." in your connection string.');
        console.error('Please replace it with your actual MongoDB Atlas connection string.');
        process.exit(1);
    }

    console.log(`🚀 Starting Sync...`);
    console.log(`FROM: ${sourceUri.split('@').pop()}`); // Log safely
    console.log(`TO:   ${targetUri.split('@').pop()}`);

    const sourceClient = new MongoClient(sourceUri);
    const targetClient = new MongoClient(targetUri);

    try {
        await sourceClient.connect();
        await targetClient.connect();
        console.log('✅ Connected to both databases.');

        const sourceDb = sourceClient.db();
        const targetDb = targetClient.db(); // It will use the db name from URI

        const collections = await sourceDb.listCollections().toArray();

        for (const col of collections) {
            const colName = col.name;
            if (colName.startsWith('system.')) continue;

            console.log(`📦 Syncing collection: ${colName}...`);

            const sourceCol = sourceDb.collection(colName);
            const targetCol = targetDb.collection(colName);

            // Get all documents
            const docs = await sourceCol.find().toArray();

            if (docs.length > 0) {
                // Bulk write to target (upsert)
                const bulkOps = docs.map(doc => ({
                    replaceOne: {
                        filter: { _id: doc._id },
                        replacement: doc,
                        upsert: true
                    }
                }));

                const result = await targetCol.bulkWrite(bulkOps);
                console.log(`   - Matched: ${result.matchedCount}, Modified: ${result.modifiedCount}, Upserted: ${result.upsertedCount}, Inserted: ${result.insertedCount}`);
            } else {
                console.log(`   - Skipped (empty)`);
            }
        }

        console.log(`🎉 Sync Completed Successfully!`);

    } catch (err) {
        console.error('❌ Sync Failed:', err);
    } finally {
        await sourceClient.close();
        await targetClient.close();
    }
}

syncDB();
