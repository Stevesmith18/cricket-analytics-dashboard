/**
 * MongoDB Database Setup Script
 * Creates collections and indexes for Cricket Performance Analytics System
 * 
 * Run with: node scripts/setup-mongodb.js
 */

const { MongoClient } = require('mongodb');

// Get MongoDB URI from environment
const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/cricket-analytics';
const dbName = 'cricket-analytics';

async function setupDatabase() {
  let client;
  
  try {
    // Connect to MongoDB
    client = new MongoClient(mongoUri);
    await client.connect();
    console.log('✓ Connected to MongoDB');
    
    const db = client.db(dbName);
    
    // Drop existing collections if they exist (for fresh setup)
    const collections = await db.listCollections().toArray();
    const collectionNames = collections.map(c => c.name);
    
    for (const collName of collectionNames) {
      if (['players', 'matches', 'performance'].includes(collName)) {
        await db.collection(collName).deleteMany({});
        console.log(`✓ Cleared collection: ${collName}`);
      }
    }
    
    // 1. Create Players Collection
    await db.createCollection('players', {
      validator: {
        $jsonSchema: {
          bsonType: 'object',
          required: ['name', 'role', 'team', 'createdAt'],
          properties: {
            _id: { bsonType: 'objectId' },
            name: { bsonType: 'string', description: 'Player full name' },
            role: { 
              enum: ['Batsman', 'Bowler', 'All-Rounder'],
              description: 'Playing role'
            },
            team: { bsonType: 'string', description: 'Team name' },
            jerseyNumber: { bsonType: 'int' },
            createdAt: { bsonType: 'date' },
            updatedAt: { bsonType: 'date' }
          }
        }
      }
    });
    console.log('✓ Created Players collection');
    
    // 2. Create Matches Collection
    await db.createCollection('matches', {
      validator: {
        $jsonSchema: {
          bsonType: 'object',
          required: ['opponentTeam', 'date', 'venue', 'createdAt'],
          properties: {
            _id: { bsonType: 'objectId' },
            opponentTeam: { bsonType: 'string' },
            date: { bsonType: 'date' },
            venue: { bsonType: 'string' },
            result: { 
              enum: ['Won', 'Lost', 'Tied', 'No Result'],
              description: 'Match result'
            },
            runsScored: { bsonType: 'int', description: 'Total runs scored by team' },
            runsAgainst: { bsonType: 'int', description: 'Runs conceded by team' },
            createdAt: { bsonType: 'date' },
            updatedAt: { bsonType: 'date' }
          }
        }
      }
    });
    console.log('✓ Created Matches collection');
    
    // 3. Create Performance Collection
    await db.createCollection('performance');
    console.log('✓ Created Performance collection');
    
    // Create indexes for better query performance
    
    // Players indexes
    await db.collection('players').createIndex({ team: 1 });
    await db.collection('players').createIndex({ role: 1 });
    await db.collection('players').createIndex({ name: 'text' });
    
    // Matches indexes
    await db.collection('matches').createIndex({ date: -1 });
    await db.collection('matches').createIndex({ opponentTeam: 1 });
    
    // Performance indexes
    await db.collection('performance').createIndex({ playerId: 1 });
    await db.collection('performance').createIndex({ matchId: 1 });
    await db.collection('performance').createIndex({ playerId: 1, matchId: 1 }, { unique: true });
    await db.collection('performance').createIndex({ createdAt: -1 });
    
    console.log('✓ Created indexes');
    
    // Seed sample data
    const now = new Date();
    
    // Insert sample players
    const playersResult = await db.collection('players').insertMany([
      {
        name: 'Rohit Sharma',
        role: 'Batsman',
        team: 'College A',
        jerseyNumber: 1,
        createdAt: now,
        updatedAt: now
      },
      {
        name: 'Jasprit Bumrah',
        role: 'Bowler',
        team: 'College A',
        jerseyNumber: 2,
        createdAt: now,
        updatedAt: now
      },
      {
        name: 'Virat Kohli',
        role: 'All-Rounder',
        team: 'College A',
        jerseyNumber: 3,
        createdAt: now,
        updatedAt: now
      },
      {
        name: 'Hardik Pandya',
        role: 'All-Rounder',
        team: 'College B',
        jerseyNumber: 4,
        createdAt: now,
        updatedAt: now
      },
      {
        name: 'Yuzvendra Chahal',
        role: 'Bowler',
        team: 'College B',
        jerseyNumber: 5,
        createdAt: now,
        updatedAt: now
      }
    ]);
    
    const playerIds = Object.values(playersResult.insertedIds);
    console.log(`✓ Inserted ${playerIds.length} sample players`);
    
    // Insert sample matches
    const matchesResult = await db.collection('matches').insertMany([
      {
        opponentTeam: 'College B',
        date: new Date('2024-01-15'),
        venue: 'Campus Ground 1',
        result: 'Won',
        runsScored: 180,
        runsAgainst: 165,
        createdAt: now,
        updatedAt: now
      },
      {
        opponentTeam: 'College C',
        date: new Date('2024-01-20'),
        venue: 'Campus Ground 2',
        result: 'Lost',
        runsScored: 145,
        runsAgainst: 150,
        createdAt: now,
        updatedAt: now
      },
      {
        opponentTeam: 'College D',
        date: new Date('2024-01-25'),
        venue: 'Campus Ground 1',
        result: 'Won',
        runsScored: 200,
        runsAgainst: 140,
        createdAt: now,
        updatedAt: now
      }
    ]);
    
    const matchIds = Object.values(matchesResult.insertedIds);
    console.log(`✓ Inserted ${matchIds.length} sample matches`);
    
    // Insert sample performance data
    await db.collection('performance').insertMany([
      // Match 1 performances
      {
        playerId: playerIds[0],
        matchId: matchIds[0],
        runsScored: 45,
        ballsFaced: 38,
        wicketsTaken: 0,
        oversBowled: 0,
        runsConceded: 0,
        createdAt: now,
        updatedAt: now
      },
      {
        playerId: playerIds[1],
        matchId: matchIds[0],
        runsScored: 0,
        ballsFaced: 0,
        wicketsTaken: 2,
        oversBowled: 4,
        runsConceded: 28,
        createdAt: now,
        updatedAt: now
      },
      {
        playerId: playerIds[2],
        matchId: matchIds[0],
        runsScored: 52,
        ballsFaced: 44,
        wicketsTaken: 1,
        oversBowled: 2,
        runsConceded: 15,
        createdAt: now,
        updatedAt: now
      },
      // Match 2 performances
      {
        playerId: playerIds[0],
        matchId: matchIds[1],
        runsScored: 38,
        ballsFaced: 42,
        wicketsTaken: 0,
        oversBowled: 0,
        runsConceded: 0,
        createdAt: now,
        updatedAt: now
      },
      {
        playerId: playerIds[1],
        matchId: matchIds[1],
        runsScored: 0,
        ballsFaced: 0,
        wicketsTaken: 1,
        oversBowled: 4,
        runsConceded: 35,
        createdAt: now,
        updatedAt: now
      },
      // Match 3 performances
      {
        playerId: playerIds[0],
        matchId: matchIds[2],
        runsScored: 68,
        ballsFaced: 52,
        wicketsTaken: 0,
        oversBowled: 0,
        runsConceded: 0,
        createdAt: now,
        updatedAt: now
      },
      {
        playerId: playerIds[2],
        matchId: matchIds[2],
        runsScored: 45,
        ballsFaced: 38,
        wicketsTaken: 2,
        oversBowled: 3,
        runsConceded: 20,
        createdAt: now,
        updatedAt: now
      }
    ]);
    
    console.log('✓ Inserted sample performance data');
    
    console.log('\n✅ Database setup completed successfully!');
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Error setting up database:', error);
    process.exit(1);
  } finally {
    if (client) {
      await client.close();
    }
  }
}

setupDatabase();
