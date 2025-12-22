
import { MongoClient } from 'mongodb';
import dotenv from 'dotenv';
dotenv.config();
require('dotenv').config();

const SOURCE_URI = process.env.DATABASE_URI || 'mongodb://localhost:27017/ivyspa-cms';
const DEST_URI = process.env.MONGODB_URI;

if (!DEST_URI) {
    console.error('Error: MONGODB_URI (Atlas) not defined in .env');
    process.exit(1);
}

async function sync() {
    console.log('Starting DB Sync...');
    console.log('Source:', SOURCE_URI);
    console.log('Destination:', DEST_URI.split('@')[1]); // Hide credentials

    const srcClient = new MongoClient(SOURCE_URI);
    const destClient = new MongoClient(DEST_URI);

    try {
        await srcClient.connect();
        console.log('Connected to Source');
        await destClient.connect();
        console.log('Connected to Destination');

        const srcDb = srcClient.db();
        const destDb = destClient.db();

        const collections = await srcDb.listCollections().toArray();

        for (const col of collections) {
            if (col.name.startsWith('system.')) continue;

            console.log(`Syncing collection: ${col.name}`);
            const srcColl = srcDb.collection(col.name);
            const destColl = destDb.collection(col.name);

            const docs = await srcColl.find().toArray();

            if (docs.length > 0) {
                // Clear destination
                await destColl.deleteMany({});
                // Insert
                await destColl.insertMany(docs);
                console.log(`  - Copied ${docs.length} documents.`);
            } else {
                console.log(`  - Skipped (Empty)`);
            }
        }

        console.log('Sync Complete!');

    } catch (err) {
        console.error('Sync Error:', err);
    } finally {
        await srcClient.close();
        await destClient.close();
    }
}

sync();
