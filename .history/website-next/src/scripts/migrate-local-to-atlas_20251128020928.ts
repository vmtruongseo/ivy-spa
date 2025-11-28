
import { MongoClient } from 'mongodb';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Load environment variables
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const LOCAL_URI = 'mongodb://localhost:27017/ivyspa-cms';
const ATLAS_URI = process.env.MONGODB_URI;

if (!ATLAS_URI) {
  console.error('❌ Error: MONGODB_URI is not defined in .env');
  process.exit(1);
}

async function migrate() {
  console.log('🚀 Starting migration from Local Docker MongoDB to MongoDB Atlas...');
  console.log(`📂 Source: ${LOCAL_URI}`);
  console.log(`☁️  Target: MongoDB Atlas (Hidden)`);

  const localClient = new MongoClient(LOCAL_URI);
  const atlasClient = new MongoClient(ATLAS_URI as string);

  try {
    await localClient.connect();
    console.log('✅ Connected to Local DB');
    
    await atlasClient.connect();
    console.log('✅ Connected to Atlas DB');

    const localDb = localClient.db();
    const atlasDb = atlasClient.db(); // Uses the db name from the connection string

    // Get all collections from local
    const collections = await localDb.listCollections().toArray();

    for (const collection of collections) {
      const colName = collection.name;
      console.log(`\n📦 Processing collection: ${colName}`);

      // Skip system collections
      if (colName.startsWith('system.')) continue;

      const srcCol = localDb.collection(colName);
      const destCol = atlasDb.collection(colName);

      // Fetch all documents
      const docs = await srcCol.find({}).toArray();
      const count = docs.length;

      if (count === 0) {
        console.log(`   ⚠️  Skipping empty collection`);
        continue;
      }

      // Clear destination collection to ensure 1:1 copy
      await destCol.deleteMany({});
      
      // Insert documents
      await destCol.insertMany(docs);
      console.log(`   ✅ Migrated ${count} documents`);
    }

    console.log('\n🎉 Migration completed successfully!');
    console.log('👉 Your local data is now live on MongoDB Atlas.');

  } catch (error) {
    console.error('❌ Migration failed:', error);
  } finally {
    await localClient.close();
    await atlasClient.close();
  }
}

migrate();
