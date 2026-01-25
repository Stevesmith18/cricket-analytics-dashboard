import { NextRequest, NextResponse } from 'next/server';
import { getDB } from '../lib/mongodb';

/**
 * Setup endpoint for initializing the database
 * Can be called after deployment to load initial data
 */
export async function POST(request: NextRequest) {
  try {
    // Check for authorization token (optional security)
    const authHeader = request.headers.get('authorization');
    const expectedToken = process.env.SETUP_TOKEN || 'cricket-setup-2024';
    
    if (authHeader !== `Bearer ${expectedToken}`) {
      return NextResponse.json(
        { error: 'Unauthorized. Provide valid authorization header.' },
        { status: 401 }
      );
    }

    const db = await getDB();
    const now = new Date();
    
    // Check if data already exists
    const playerCount = await db.collection('players').countDocuments();
    
    if (playerCount > 0) {
      return NextResponse.json(
        { 
          message: 'Database already initialized',
          playersCount: playerCount,
          matches: await db.collection('matches').countDocuments(),
          performances: await db.collection('performance').countDocuments()
        },
        { status: 200 }
      );
    }

    // Initialize collections with basic indexes
    const collectionsToCreate = ['players', 'matches', 'performance'];
    
    for (const collName of collectionsToCreate) {
      const collections = await db.listCollections().toArray();
      if (!collections.map(c => c.name).includes(collName)) {
        await db.createCollection(collName);
      }
    }

    // Create indexes
    await db.collection('players').createIndex({ team: 1 });
    await db.collection('players').createIndex({ role: 1 });
    await db.collection('players').createIndex({ name: 'text' });

    await db.collection('matches').createIndex({ date: -1 });
    await db.collection('matches').createIndex({ opponentTeam: 1 });

    await db.collection('performance').createIndex({ playerId: 1 });
    await db.collection('performance').createIndex({ matchId: 1 });
    await db.collection('performance').createIndex({ playerId: 1, matchId: 1 }, { unique: true });

    console.log('✓ Database collections and indexes initialized');

    return NextResponse.json(
      { 
        message: 'Database setup completed successfully',
        details: {
          collectionsCreated: collectionsToCreate,
          indexesCreated: true,
          nextStep: 'Load IPL 2017 data using /api/setup/load-data endpoint'
        }
      },
      { status: 200 }
    );

  } catch (error) {
    console.error('Setup error:', error);
    return NextResponse.json(
      { error: 'Setup failed', message: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json(
    { 
      message: 'Setup endpoint for database initialization',
      usage: 'POST /api/setup with Authorization: Bearer <token>',
      availableEndpoints: [
        '/api/setup - Initialize collections and indexes',
        '/api/setup/load-data - Load IPL 2017 sample data'
      ]
    },
    { status: 200 }
  );
}
