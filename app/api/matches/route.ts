import { NextRequest, NextResponse } from 'next/server';
import { getDB } from '../lib/mongodb';

export async function GET() {
  try {
    const db = await getDB();
    const matches = await db.collection('matches')
      .find({})
      .sort({ date: -1 })
      .toArray();
    
    return NextResponse.json(matches, { status: 200 });
  } catch (error) {
    console.error('Error fetching matches:', error);
    return NextResponse.json(
      { error: 'Failed to fetch matches' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { opponentTeam, date, venue, result, runsScored, runsAgainst } = body;

    if (!opponentTeam || !date || !venue) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const db = await getDB();
    const now = new Date();
    
    const result_insert = await db.collection('matches').insertOne({
      opponentTeam,
      date: new Date(date),
      venue,
      result: result || 'No Result',
      runsScored: runsScored || 0,
      runsAgainst: runsAgainst || 0,
      createdAt: now,
      updatedAt: now,
    });

    return NextResponse.json(
      {
        _id: result_insert.insertedId,
        opponentTeam,
        date: new Date(date),
        venue,
        result: result || 'No Result',
        runsScored: runsScored || 0,
        runsAgainst: runsAgainst || 0,
        createdAt: now,
        updatedAt: now,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating match:', error);
    return NextResponse.json(
      { error: 'Failed to create match' },
      { status: 500 }
    );
  }
}
