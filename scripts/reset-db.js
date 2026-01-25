/**
 * Reset MongoDB Database
 */

const { MongoClient } = require('mongodb');

const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/cricket-analytics';

async function resetDatabase() {
  let client;
  
  try {
    client = new MongoClient(mongoUri);
    await client.connect();
    console.log('✓ Connected to MongoDB');
    
    const db = client.db('cricket-analytics');
    
    // Drop all collections
    const collections = await db.listCollections().toArray();
    for (const collection of collections) {
      await db.collection(collection.name).drop();
      console.log(`✓ Dropped collection: ${collection.name}`);
    }
    
    console.log('✅ Database reset completed!');
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    if (client) {
      await client.close();
    }
  }
}

resetDatabase();
