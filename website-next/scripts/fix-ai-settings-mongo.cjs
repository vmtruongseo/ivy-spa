
const { MongoClient } = require('mongodb');

const uri = "mongodb://localhost:27017";
const dbName = "ivyspa-cms";
const validOpenAIKey = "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";

async function run() {
  const client = new MongoClient(uri);
  try {
    await client.connect();
    console.log("Connected to MongoDB");
    const db = client.db(dbName);
    const globals = db.collection('globals');

    // Find the integration-settings global
    // Payload stores globals with _id as the slug usually, or just one document per global model?
    // Payload 3.0 might store them in 'globals' collection with 'globalType' or similar.
    // Let's check the collections first.
    
    const collections = await db.listCollections().toArray();
    console.log("Collections:", collections.map(c => c.name));

    // Usually Payload stores globals in separate collections named after the global slug?
    // Or in a 'globals' collection?
    // Let's check if 'integration-settings' exists as a collection.
    
    if (collections.find(c => c.name === 'integration-settings')) {
        // ...
    } else {
        console.log("'integration-settings' collection not found. Checking 'globals'...");
        // Check if 'globals' collection has it
        const globalsCollection = db.collection('globals');
        const allGlobals = await globalsCollection.find({}).toArray();
        console.log("Globals found:", allGlobals.map(g => g.globalType || g.slug || g._id));
        
        // If Payload stores globals in 'globals' collection, we need to find the right document.
        // Usually it uses 'globalType' field.
        
        const integrationSettings = await globalsCollection.findOne({ globalType: 'integration-settings' });
        if (integrationSettings) {
             console.log("Found integration-settings in globals collection. Updating...");
             await globalsCollection.updateOne(
                { globalType: 'integration-settings' },
                { 
                    $set: { 
                        openaiApiKey: validOpenAIKey,
                        primaryAIProvider: 'openai',
                        openaiModel: 'gpt-4o'
                    } 
                }
             );
             console.log("Updated successfully.");
        } else {
            console.log("integration-settings not found in globals. Creating it...");
            // Create it
            await globalsCollection.insertOne({
                globalType: 'integration-settings',
                openaiApiKey: validOpenAIKey,
                primaryAIProvider: 'openai',
                openaiModel: 'gpt-4o',
                createdAt: new Date(),
                updatedAt: new Date()
            });
            console.log("Created successfully.");
        }
    }

  } catch (e) {
    console.error(e);
  } finally {
    await client.close();
  }
}

run();
