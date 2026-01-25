import { NextRequest, NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getDB } from '../../lib/mongodb';

/**
 * Data loading endpoint for IPL 2017 dataset
 */
export async function POST(request: NextRequest) {
  try {
    // Check authorization
    const authHeader = request.headers.get('authorization');
    const expectedToken = process.env.SETUP_TOKEN || 'cricket-setup-2024';
    
    if (authHeader !== `Bearer ${expectedToken}`) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const db = await getDB();
    const now = new Date();

    // Check if data already loaded
    const existingPlayers = await db.collection('players').countDocuments();
    if (existingPlayers > 0) {
      return NextResponse.json(
        { message: 'Data already loaded', playersCount: existingPlayers },
        { status: 200 }
      );
    }

    // IPL 2017 Teams and players
    const ipl2017Teams: { [key: string]: string[] } = {
      'Mumbai Indians': ['Rohit Sharma', 'Ambati Rayudu', 'Suryakumar Yadav', 'Hardik Pandya', 'Kieron Pollard', 'Jasprit Bumrah'],
      'Kolkata Knight Riders': ['Gautam Gambhir', 'Robin Uthappa', 'Nitish Rana', 'Andre Russell', 'Sunil Narine'],
      'Royal Challengers Bangalore': ['Virat Kohli', 'AB de Villiers', 'Kedar Jadhav', 'Yuzvendra Chahal'],
      'Sunrisers Hyderabad': ['David Warner', 'Shikhar Dhawan', 'Kane Williamson', 'Bhuvneshwar Kumar'],
      'Delhi Daredevils': ['Rishabh Pant', 'Shreyas Iyer', 'Mohammed Shami'],
      'Kings XI Punjab': ['Glenn Maxwell', 'Murali Vijay', 'Sandeep Sharma'],
      'Rajasthan Royals': ['Steve Smith', 'Ajinkya Rahane', 'Ben Stokes'],
      'Chennai Super Kings': ['MS Dhoni', 'Suresh Raina', 'Ravichandran Ashwin']
    };

    // Insert players
    const players: any[] = [];
    for (const [team, playerList] of Object.entries(ipl2017Teams)) {
      let jerseyNum = 1;
      for (const playerName of playerList) {
        const roles = ['Batsman', 'Bowler', 'All-Rounder'];
        const role = roles[Math.floor(Math.random() * roles.length)];
        
        players.push({
          name: playerName,
          role: role,
          team: team,
          jerseyNumber: jerseyNum++,
          createdAt: now,
          updatedAt: now
        });
      }
    }

    const playersResult = await db.collection('players').insertMany(players);
    console.log(`✓ Inserted ${playersResult.insertedIds.length} players`);

    // Create player name to ID map
    const allPlayers = await db.collection('players').find({}).toArray();
    const playerMap: { [key: string]: ObjectId } = {};
    allPlayers.forEach(p => {
      playerMap[p.name] = p._id;
    });

    // Insert sample matches
    const matches = [
      { opponentTeam: 'Sunrisers Hyderabad', date: '2017-04-05', venue: 'MA Chidambaram Stadium', result: 'Won', runs1: 128, runs2: 126 },
      { opponentTeam: 'Delhi Daredevils', date: '2017-04-05', venue: 'Arun Jaitley Stadium', result: 'Won', runs1: 153, runs2: 147 },
      { opponentTeam: 'Rising Pune Supergiants', date: '2017-04-06', venue: 'Wankhede Stadium', result: 'Won', runs1: 170, runs2: 158 },
      { opponentTeam: 'Sunrisers Hyderabad', date: '2017-04-06', venue: 'Eden Gardens', result: 'Won', runs1: 203, runs2: 149 },
      { opponentTeam: 'Rajasthan Royals', date: '2017-04-07', venue: 'Punjab Cricket Association', result: 'Won', runs1: 199, runs2: 170 }
    ];

    const matchDocs = matches.map(m => ({
      opponentTeam: m.opponentTeam,
      date: new Date(m.date),
      venue: m.venue,
      result: m.result,
      runsScored: m.runs1,
      runsAgainst: m.runs2,
      createdAt: now,
      updatedAt: now
    }));

    const matchesResult = await db.collection('matches').insertMany(matchDocs);
    console.log(`✓ Inserted ${matchesResult.insertedIds.length} matches`);

    // Insert sample performance data
    const performances = [
      { playerName: 'Rohit Sharma', matchIndex: 0, runsScored: 50, ballsFaced: 38, wickets: 0, overs: 0, runsConceded: 0 },
      { playerName: 'Jasprit Bumrah', matchIndex: 0, runsScored: 0, ballsFaced: 0, wickets: 2, overs: 4, runsConceded: 28 },
      { playerName: 'Virat Kohli', matchIndex: 1, runsScored: 45, ballsFaced: 35, wickets: 0, overs: 0, runsConceded: 0 },
      { playerName: 'Yuzvendra Chahal', matchIndex: 1, runsScored: 0, ballsFaced: 0, wickets: 1, overs: 4, runsConceded: 30 },
      { playerName: 'David Warner', matchIndex: 2, runsScored: 55, ballsFaced: 42, wickets: 0, overs: 0, runsConceded: 0 },
      { playerName: 'Bhuvneshwar Kumar', matchIndex: 2, runsScored: 0, ballsFaced: 0, wickets: 2, overs: 4, runsConceded: 25 }
    ];

    const allMatches = await db.collection('matches').find({}).toArray();
    const performanceData = performances
      .filter(p => playerMap[p.playerName] && allMatches[p.matchIndex])
      .map(p => ({
        playerId: playerMap[p.playerName],
        matchId: allMatches[p.matchIndex]._id,
        runsScored: p.runsScored,
        ballsFaced: p.ballsFaced,
        wicketsTaken: p.wickets,
        oversBowled: p.overs,
        runsConceded: p.runsConceded,
        createdAt: now,
        updatedAt: now
      }));

    if (performanceData.length > 0) {
      const perfResult = await db.collection('performance').insertMany(performanceData);
      console.log(`✓ Inserted ${perfResult.insertedIds.length} performance records`);
    }

    return NextResponse.json(
      {
        message: 'IPL 2017 dataset loaded successfully',
        statistics: {
          playersCreated: playersResult.insertedIds.length,
          matchesCreated: matchesResult.insertedIds.length,
          performanceRecords: performanceData.length,
          teams: Object.keys(ipl2017Teams).length
        }
      },
      { status: 200 }
    );

  } catch (error) {
    console.error('Data loading error:', error);
    return NextResponse.json(
      { error: 'Failed to load data', message: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json(
    { 
      message: 'IPL 2017 data loader endpoint',
      usage: 'POST /api/setup/load-data with Authorization: Bearer <token>'
    },
    { status: 200 }
  );
}
