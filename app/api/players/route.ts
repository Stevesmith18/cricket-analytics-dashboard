import { NextRequest, NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getDB } from '../lib/mongodb';

export async function GET() {
  try {
    const db = await getDB();
    const players = await db.collection('players')
      .find({})
      .sort({ createdAt: -1 })
      .toArray();
    
    return NextResponse.json(players, { status: 200 });
  } catch (error) {
    console.error('Error fetching players:', error);
    return NextResponse.json(
      { error: 'Failed to fetch players' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, role, team, jerseyNumber } = body;

    if (!name || !role || !team) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const db = await getDB();
    const now = new Date();
    
    const result = await db.collection('players').insertOne({
      name,
      role,
      team,
      jerseyNumber: jerseyNumber || null,
      createdAt: now,
      updatedAt: now,
    });

    return NextResponse.json(
      { 
        _id: result.insertedId,
        name,
        role,
        team,
        jerseyNumber,
        createdAt: now,
        updatedAt: now,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating player:', error);
    return NextResponse.json(
      { error: 'Failed to create player' },
      { status: 500 }
    );
  }
}
