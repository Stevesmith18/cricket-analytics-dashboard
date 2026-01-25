import { NextRequest, NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getDB } from '../lib/mongodb';

interface PlayerStats {
  _id: ObjectId;
  name: string;
  role: string;
  team: string;
  totalRuns: number;
  totalWickets: number;
  totalMatches: number;
  strikeRate: number;
  economy: number;
  performanceScore: number;
  averageRuns: number;
  averageWickets: number;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') || 'all';
    const team = searchParams.get('team');

    const db = await getDB();

    if (type === 'topBatsmen') {
      return getTopBatsmen(db, team);
    } else if (type === 'topBowlers') {
      return getTopBowlers(db, team);
    } else if (type === 'playerStats') {
      const playerId = searchParams.get('playerId');
      if (!playerId) {
        return NextResponse.json(
          { error: 'playerId required for playerStats' },
          { status: 400 }
        );
      }
      return getPlayerStats(db, playerId);
    } else if (type === 'teamStats') {
      if (!team) {
        return NextResponse.json(
          { error: 'team required for teamStats' },
          { status: 400 }
        );
      }
      return getTeamStats(db, team);
    } else {
      return getOverallStats(db, team);
    }
  } catch (error) {
    console.error('Error fetching analytics:', error);
    return NextResponse.json(
      { error: 'Failed to fetch analytics data' },
      { status: 500 }
    );
  }
}

async function getTopBatsmen(db: any, team: string | null) {
  const matchStage = team
    ? {
        $lookup: {
          from: 'players',
          localField: 'playerId',
          foreignField: '_id',
          as: 'player',
        },
      }
    : {
        $lookup: {
          from: 'players',
          localField: 'playerId',
          foreignField: '_id',
          as: 'player',
        },
      };

  const pipeline = [
    {
      $group: {
        _id: '$playerId',
        totalRuns: { $sum: '$runsScored' },
        totalMatches: { $sum: 1 },
        ballsFaced: { $sum: '$ballsFaced' },
      },
    },
    {
      $lookup: {
        from: 'players',
        localField: '_id',
        foreignField: '_id',
        as: 'player',
      },
    },
    { $unwind: '$player' },
  ];

  if (team) {
    pipeline.push({ $match: { 'player.team': team } });
  }

  pipeline.push(
    {
      $addFields: {
        strikeRate: {
          $cond: [
            { $eq: ['$ballsFaced', 0] },
            0,
            { $multiply: [{ $divide: ['$totalRuns', '$ballsFaced'] }, 100] },
          ],
        },
        averageRuns: { $divide: ['$totalRuns', '$totalMatches'] },
      },
    },
    { $sort: { totalRuns: -1 } },
    { $limit: 10 },
    {
      $project: {
        _id: 1,
        name: '$player.name',
        role: '$player.role',
        team: '$player.team',
        totalRuns: 1,
        totalMatches: 1,
        strikeRate: { $round: ['$strikeRate', 2] },
        averageRuns: { $round: ['$averageRuns', 2] },
      },
    }
  );

  const result = await db.collection('performance').aggregate(pipeline).toArray();
  return NextResponse.json(result, { status: 200 });
}

async function getTopBowlers(db: any, team: string | null) {
  const pipeline = [
    {
      $group: {
        _id: '$playerId',
        totalWickets: { $sum: '$wicketsTaken' },
        totalMatches: { $sum: 1 },
        totalRuns: { $sum: '$runsConceded' },
        totalOvers: { $sum: '$oversBowled' },
      },
    },
    {
      $lookup: {
        from: 'players',
        localField: '_id',
        foreignField: '_id',
        as: 'player',
      },
    },
    { $unwind: '$player' },
  ];

  if (team) {
    pipeline.push({ $match: { 'player.team': team } });
  }

  pipeline.push(
    {
      $addFields: {
        economy: {
          $cond: [
            { $eq: ['$totalOvers', 0] },
            0,
            { $divide: ['$totalRuns', '$totalOvers'] },
          ],
        },
        averageWickets: { $divide: ['$totalWickets', '$totalMatches'] },
      },
    },
    { $sort: { totalWickets: -1 } },
    { $limit: 10 },
    {
      $project: {
        _id: 1,
        name: '$player.name',
        role: '$player.role',
        team: '$player.team',
        totalWickets: 1,
        totalMatches: 1,
        economy: { $round: ['$economy', 2] },
        averageWickets: { $round: ['$averageWickets', 2] },
      },
    }
  );

  const result = await db.collection('performance').aggregate(pipeline).toArray();
  return NextResponse.json(result, { status: 200 });
}

async function getPlayerStats(db: any, playerId: string) {
  const pipeline = [
    { $match: { playerId: new ObjectId(playerId) } },
    {
      $group: {
        _id: '$playerId',
        totalRuns: { $sum: '$runsScored' },
        totalWickets: { $sum: '$wicketsTaken' },
        totalMatches: { $sum: 1 },
        ballsFaced: { $sum: '$ballsFaced' },
        runsConceded: { $sum: '$runsConceded' },
        oversBowled: { $sum: '$oversBowled' },
      },
    },
    {
      $lookup: {
        from: 'players',
        localField: '_id',
        foreignField: '_id',
        as: 'player',
      },
    },
    { $unwind: '$player' },
    {
      $addFields: {
        strikeRate: {
          $cond: [
            { $eq: ['$ballsFaced', 0] },
            0,
            { $multiply: [{ $divide: ['$totalRuns', '$ballsFaced'] }, 100] },
          ],
        },
        economy: {
          $cond: [
            { $eq: ['$oversBowled', 0] },
            0,
            { $divide: ['$runsConceded', '$oversBowled'] },
          ],
        },
        performanceScore: {
          $add: [
            { $multiply: ['$totalRuns', 0.6] },
            { $multiply: ['$totalWickets', 0.4] },
          ],
        },
        averageRuns: { $divide: ['$totalRuns', '$totalMatches'] },
        averageWickets: { $divide: ['$totalWickets', '$totalMatches'] },
      },
    },
    {
      $project: {
        _id: 1,
        name: '$player.name',
        role: '$player.role',
        team: '$player.team',
        totalRuns: 1,
        totalWickets: 1,
        totalMatches: 1,
        strikeRate: { $round: ['$strikeRate', 2] },
        economy: { $round: ['$economy', 2] },
        performanceScore: { $round: ['$performanceScore', 2] },
        averageRuns: { $round: ['$averageRuns', 2] },
        averageWickets: { $round: ['$averageWickets', 2] },
      },
    },
  ];

  const result = await db.collection('performance').aggregate(pipeline).toArray();
  return NextResponse.json(result[0] || {}, { status: 200 });
}

async function getTeamStats(db: any, team: string) {
  const players = await db.collection('players').find({ team }).toArray();
  const playerIds = players.map((p: any) => p._id);

  const pipeline = [
    { $match: { playerId: { $in: playerIds } } },
    {
      $group: {
        _id: null,
        totalRuns: { $sum: '$runsScored' },
        totalWickets: { $sum: '$wicketsTaken' },
        totalMatches: { $sum: 1 },
        totalPlayers: { $addToSet: '$playerId' },
      },
    },
    {
      $addFields: {
        totalPlayers: { $size: '$totalPlayers' },
        averageRunsPerMatch: { $divide: ['$totalRuns', '$totalMatches'] },
      },
    },
    {
      $project: {
        team: team,
        totalRuns: 1,
        totalWickets: 1,
        totalMatches: 1,
        totalPlayers: 1,
        averageRunsPerMatch: { $round: ['$averageRunsPerMatch', 2] },
      },
    },
  ];

  const result = await db.collection('performance').aggregate(pipeline).toArray();
  return NextResponse.json(result[0] || {}, { status: 200 });
}

async function getOverallStats(db: any, team: string | null) {
  let matchStage = {};
  if (team) {
    const players = await db.collection('players').find({ team }).toArray();
    const playerIds = players.map((p: any) => p._id);
    matchStage = { playerId: { $in: playerIds } };
  }

  const pipeline = [
    { $match: matchStage },
    {
      $facet: {
        topBatsmen: [
          {
            $group: {
              _id: '$playerId',
              totalRuns: { $sum: '$runsScored' },
              totalMatches: { $sum: 1 },
              ballsFaced: { $sum: '$ballsFaced' },
            },
          },
          {
            $lookup: {
              from: 'players',
              localField: '_id',
              foreignField: '_id',
              as: 'player',
            },
          },
          { $unwind: '$player' },
          {
            $addFields: {
              strikeRate: {
                $cond: [
                  { $eq: ['$ballsFaced', 0] },
                  0,
                  { $multiply: [{ $divide: ['$totalRuns', '$ballsFaced'] }, 100] },
                ],
              },
            },
          },
          { $sort: { totalRuns: -1 } },
          { $limit: 5 },
          {
            $project: {
              _id: 1,
              name: '$player.name',
              totalRuns: 1,
              strikeRate: { $round: ['$strikeRate', 2] },
            },
          },
        ],
        topBowlers: [
          {
            $group: {
              _id: '$playerId',
              totalWickets: { $sum: '$wicketsTaken' },
              runsConceded: { $sum: '$runsConceded' },
              oversBowled: { $sum: '$oversBowled' },
            },
          },
          {
            $lookup: {
              from: 'players',
              localField: '_id',
              foreignField: '_id',
              as: 'player',
            },
          },
          { $unwind: '$player' },
          {
            $addFields: {
              economy: {
                $cond: [
                  { $eq: ['$oversBowled', 0] },
                  0,
                  { $divide: ['$runsConceded', '$oversBowled'] },
                ],
              },
            },
          },
          { $sort: { totalWickets: -1 } },
          { $limit: 5 },
          {
            $project: {
              _id: 1,
              name: '$player.name',
              totalWickets: 1,
              economy: { $round: ['$economy', 2] },
            },
          },
        ],
      },
    },
  ];

  const result = await db.collection('performance').aggregate(pipeline).toArray();
  return NextResponse.json(result[0] || { topBatsmen: [], topBowlers: [] }, { status: 200 });
}
