import { MongoClient, Db, MongoClientOptions } from 'mongodb';

let cachedClient: MongoClient | null = null;
let cachedDb: Db | null = null;

async function connectToDatabase() {
  if (cachedClient && cachedDb) {
    return { client: cachedClient, db: cachedDb };
  }

  const mongoUri = process.env.MONGODB_URI;
  
  if (!mongoUri) {
    throw new Error('Please set MONGODB_URI in environment variables');
  }

  const client = new MongoClient(mongoUri, {
    maxPoolSize: 10,
  } as MongoClientOptions);

  await client.connect();
  
  const db = client.db('cricket-analytics');
  
  cachedClient = client;
  cachedDb = db;

  return { client, db };
}

export async function getDB() {
  const { db } = await connectToDatabase();
  return db;
}

export async function getClient() {
  const { client } = await connectToDatabase();
  return client;
}
