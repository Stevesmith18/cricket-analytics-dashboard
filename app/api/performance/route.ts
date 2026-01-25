import { NextRequest, NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getDB } from '../lib/mongodb';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const playerId = searchParams.get('playerId');
    const matchId = searchParams.get('matchId');

    const db = await getDB();
    const query: Record<string, unknown> = {};

    if (playerId) query.playerId = new ObjectId(playerId);
    if (matchId) query.matchId = new ObjectId(matchId);

    const performance = await db.collection('performance')
      .find(query)
      .sort({ createdAt: -1 })
      .toArray();
    
    return NextResponse.json(performance, { status: 200 });
  } catch (error) {
    console.error('Error fetching performance:', error);
    return NextResponse.json(
      { error: 'Failed to fetch performance data' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      playerId,
      matchId,
      runsScored,
      ballsFaced,
      wicketsTaken,
      oversBowled,
      runsConceded,
    } = body;

    if (!playerId || !matchId) {
      return NextResponse.json(
        { error: 'Missing required fields: playerId and matchId' },
        { status: 400 }
      );
    }

    const db = await getDB();
    const now = new Date();
    
    const performanceData = {
      playerId: new ObjectId(playerId),
      matchId: new ObjectId(matchId),
      runsScored: runsScored || 0,
      ballsFaced: ballsFaced || 0,
      wicketsTaken: wicketsTaken || 0,
      oversBowled: oversBowled || 0,
      runsConceded: runsConceded || 0,
      createdAt: now,
      updatedAt: now,
    };

    // Check if performance record already exists
    const existing = await db.collection('performance').findOne({
      playerId: new ObjectId(playerId),
      matchId: new ObjectId(matchId),
    });

    if (existing) {
      const result = await db.collection('performance').updateOne(
        { _id: existing._id },
        { $set: { ...performanceData, updatedAt: now } }
      );
      return NextResponse.json(
        { ...performanceData, _id: existing._id },
        { status: 200 }
      );
    }

    const result = await db.collection('performance').insertOne(performanceData);

    return NextResponse.json(
      {
        ...performanceData,
        _id: result.insertedId,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating performance record:', error);
    return NextResponse.json(
      { error: 'Failed to create performance record' },
      { status: 500 }
    );
  }
}
