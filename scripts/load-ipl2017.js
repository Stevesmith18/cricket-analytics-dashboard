/**
 * IPL 2017 Dataset Loader
 * Loads IPL 2017 data into MongoDB
 */

const { MongoClient, ObjectId } = require('mongodb');

const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/cricket-analytics';

// IPL 2017 Teams and key players
const ipl2017Teams = {
  'Mumbai Indians': ['Rohit Sharma', 'Ambati Rayudu', 'Suryakumar Yadav', 'Hardik Pandya', 'Kieron Pollard', 'Jasprit Bumrah', 'Mitchell Johnson', 'Harbhajan Singh'],
  'Kolkata Knight Riders': ['Gautam Gambhir', 'Robin Uthappa', 'Nitish Rana', 'Yusuf Pathan', 'Andre Russell', 'Sunil Narine', 'Piyush Chawla', 'Umesh Yadav'],
  'Royal Challengers Bangalore': ['Virat Kohli', 'AB de Villiers', 'Mandeep Singh', 'Kedar Jadhav', 'Samuel Badree', 'Yuzvendra Chahal', 'Mohammed Siraj', 'Corey Anderson'],
  'Sunrisers Hyderabad': ['David Warner', 'Shikhar Dhawan', 'Kane Williamson', 'Mustafizur Rahman', 'Bhuvneshwar Kumar', 'Rashid Khan', 'Deepak Hooda', 'Siddarth Kaul'],
  'Delhi Daredevils': ['Gautam Gambhir', 'Rishabh Pant', 'Sanju Samson', 'Shreyas Iyer', 'Mohammed Shami', 'Amit Mishra', 'Trent Boult', 'Rahul Tewatia'],
  'Kings XI Punjab': ['Glenn Maxwell', 'Murali Vijay', 'Akshar Patel', 'Eoin Morgan', 'Ankit Rajpoot', 'Sandeep Sharma', 'Mohit Sharma', 'Ishant Sharma'],
  'Rajasthan Royals': ['Steve Smith', 'Ajinkya Rahane', 'Jos Buttler', 'Sanju Samson', 'Ben Stokes', 'Dhawal Kulkarni', 'Jaydev Unadkat', 'Pravin Tambe'],
  'Chennai Super Kings': ['MS Dhoni', 'Suresh Raina', 'Ambati Rayudu', 'Murali Vijay', 'Shane Watson', 'Ravichandran Ashwin', 'Ravindra Jadeja', 'Harbhajan Singh']
};

// Sample matches for IPL 2017
const ipl2017Matches = [
  { teams: ['Chennai Super Kings', 'Sunrisers Hyderabad'], date: '2017-04-05', venue: 'MA Chidambaram Stadium', result: 'Won', winner: 'Chennai Super Kings', runs1: 128, runs2: 126 },
  { teams: ['Royal Challengers Bangalore', 'Delhi Daredevils'], date: '2017-04-05', venue: 'M. A. Chidambaram Stadium', result: 'Won', winner: 'Delhi Daredevils', runs1: 147, runs2: 153 },
  { teams: ['Mumbai Indians', 'Rising Pune Supergiants'], date: '2017-04-06', venue: 'Wankhede Stadium', result: 'Won', winner: 'Mumbai Indians', runs1: 170, runs2: 158 },
  { teams: ['Kolkata Knight Riders', 'Sunrisers Hyderabad'], date: '2017-04-06', venue: 'Eden Gardens', result: 'Won', winner: 'Kolkata Knight Riders', runs1: 203, runs2: 149 },
  { teams: ['Kings XI Punjab', 'Rajasthan Royals'], date: '2017-04-07', venue: 'Punjab Cricket Association Stadium', result: 'Won', winner: 'Kings XI Punjab', runs1: 199, runs2: 170 },
  { teams: ['Delhi Daredevils', 'Mumbai Indians'], date: '2017-04-07', venue: 'Arun Jaitley Stadium', result: 'Won', winner: 'Mumbai Indians', runs1: 163, runs2: 170 },
  { teams: ['Chennai Super Kings', 'Kings XI Punjab'], date: '2017-04-08', venue: 'PCA Stadium', result: 'Won', winner: 'Kings XI Punjab', runs1: 150, runs2: 161 },
  { teams: ['Royal Challengers Bangalore', 'Kolkata Knight Riders'], date: '2017-04-08', venue: 'M. Chinnaswamy Stadium', result: 'Won', winner: 'Royal Challengers Bangalore', runs1: 171, runs2: 140 },
  { teams: ['Rajasthan Royals', 'Sunrisers Hyderabad'], date: '2017-04-09', venue: 'Sawai Mansingh Stadium', result: 'Won', winner: 'Rajasthan Royals', runs1: 153, runs2: 149 },
  { teams: ['Mumbai Indians', 'Kings XI Punjab'], date: '2017-04-09', venue: 'Wankhede Stadium', result: 'Won', winner: 'Mumbai Indians', runs1: 174, runs2: 155 }
];

async function loadIPL2017Data() {
  let client;
  
  try {
    client = new MongoClient(mongoUri);
    await client.connect();
    console.log('✓ Connected to MongoDB');
    
    const db = client.db('cricket-analytics');
    const now = new Date();
    
    // Clear existing data
    await db.collection('players').deleteMany({});
    await db.collection('matches').deleteMany({});
    await db.collection('performance').deleteMany({});
    console.log('✓ Cleared existing data');
    
    // Insert players from all teams
    const players = [];
    let playerIndex = 1;
    const teamPlayerMap = {};
    
    for (const [team, playerList] of Object.entries(ipl2017Teams)) {
      teamPlayerMap[team] = [];
      
      for (const playerName of playerList) {
        const roles = ['Batsman', 'Bowler', 'All-Rounder'];
        const role = roles[Math.floor(Math.random() * roles.length)];
        
        const player = {
          name: playerName,
          role: role,
          team: team,
          jerseyNumber: playerIndex,
          createdAt: now,
          updatedAt: now
        };
        
        players.push(player);
        playerIndex++;
      }
    }
    
    const playersResult = await db.collection('players').insertMany(players);
    const playerIds = Object.values(playersResult.insertedIds);
    console.log(`✓ Inserted ${playerIds.length} players from 8 IPL teams`);
    
    // Create a map of player names to IDs
    const playerNameToId = {};
    const insertedPlayers = await db.collection('players').find({}).toArray();
    insertedPlayers.forEach(p => {
      playerNameToId[p.name] = p._id;
    });
    
    // Insert matches
    const matchDocs = [];
    
    for (const match of ipl2017Matches) {
      matchDocs.push({
        opponentTeam: match.teams[1],
        homeTeam: match.teams[0],
        date: new Date(match.date),
        venue: match.venue,
        result: match.winner === match.teams[0] ? 'Won' : 'Lost',
        runsScored: match.runs1,
        runsAgainst: match.runs2,
        createdAt: now,
        updatedAt: now
      });
    }
    
    const matchesResult = await db.collection('matches').insertMany(matchDocs);
    const matchIds = Object.values(matchesResult.insertedIds);
    console.log(`✓ Inserted ${matchIds.length} IPL 2017 matches`);
    
    // Get all matches
    const allMatches = await db.collection('matches').find({}).toArray();
    
    // Insert sample performance data
    const performanceData = [];
    const matchesPerformance = [
      { matchIndex: 0, performances: [
        { playerName: 'MS Dhoni', runsScored: 50, ballsFaced: 35, wicketsTaken: 0, oversBowled: 0, runsConceded: 0 },
        { playerName: 'Suresh Raina', runsScored: 30, ballsFaced: 28, wicketsTaken: 0, oversBowled: 0, runsConceded: 0 },
        { playerName: 'Ravichandran Ashwin', runsScored: 15, ballsFaced: 12, wicketsTaken: 2, oversBowled: 4, runsConceded: 18 }
      ]},
      { matchIndex: 1, performances: [
        { playerName: 'Virat Kohli', runsScored: 45, ballsFaced: 38, wicketsTaken: 0, oversBowled: 0, runsConceded: 0 },
        { playerName: 'AB de Villiers', runsScored: 35, ballsFaced: 30, wicketsTaken: 0, oversBowled: 0, runsConceded: 0 },
        { playerName: 'Yuzvendra Chahal', runsScored: 10, ballsFaced: 8, wicketsTaken: 1, oversBowled: 4, runsConceded: 28 }
      ]},
      { matchIndex: 2, performances: [
        { playerName: 'Rohit Sharma', runsScored: 68, ballsFaced: 52, wicketsTaken: 0, oversBowled: 0, runsConceded: 0 },
        { playerName: 'Ambati Rayudu', runsScored: 42, ballsFaced: 35, wicketsTaken: 0, oversBowled: 0, runsConceded: 0 },
        { playerName: 'Jasprit Bumrah', runsScored: 0, ballsFaced: 0, wicketsTaken: 3, oversBowled: 4, runsConceded: 22 }
      ]},
      { matchIndex: 3, performances: [
        { playerName: 'Robin Uthappa', runsScored: 52, ballsFaced: 40, wicketsTaken: 0, oversBowled: 0, runsConceded: 0 },
        { playerName: 'Nitish Rana', runsScored: 28, ballsFaced: 22, wicketsTaken: 0, oversBowled: 0, runsConceded: 0 },
        { playerName: 'Sunil Narine', runsScored: 0, ballsFaced: 0, wicketsTaken: 2, oversBowled: 4, runsConceded: 30 }
      ]},
      { matchIndex: 4, performances: [
        { playerName: 'Glenn Maxwell', runsScored: 62, ballsFaced: 45, wicketsTaken: 0, oversBowled: 0, runsConceded: 0 },
        { playerName: 'Murali Vijay', runsScored: 38, ballsFaced: 32, wicketsTaken: 0, oversBowled: 0, runsConceded: 0 },
        { playerName: 'Mohit Sharma', runsScored: 0, ballsFaced: 0, wicketsTaken: 2, oversBowled: 4, runsConceded: 25 }
      ]},
      { matchIndex: 5, performances: [
        { playerName: 'Rishabh Pant', runsScored: 35, ballsFaced: 30, wicketsTaken: 0, oversBowled: 0, runsConceded: 0 },
        { playerName: 'Shreyas Iyer', runsScored: 28, ballsFaced: 25, wicketsTaken: 0, oversBowled: 0, runsConceded: 0 },
        { playerName: 'Mohammed Shami', runsScored: 0, ballsFaced: 0, wicketsTaken: 1, oversBowled: 3, runsConceded: 20 }
      ]},
      { matchIndex: 6, performances: [
        { playerName: 'Suresh Raina', runsScored: 45, ballsFaced: 38, wicketsTaken: 0, oversBowled: 0, runsConceded: 0 },
        { playerName: 'MS Dhoni', runsScored: 28, ballsFaced: 24, wicketsTaken: 0, oversBowled: 0, runsConceded: 0 },
        { playerName: 'Ravindra Jadeja', runsScored: 5, ballsFaced: 4, wicketsTaken: 1, oversBowled: 2, runsConceded: 15 }
      ]},
      { matchIndex: 7, performances: [
        { playerName: 'Virat Kohli', runsScored: 58, ballsFaced: 45, wicketsTaken: 0, oversBowled: 0, runsConceded: 0 },
        { playerName: 'AB de Villiers', runsScored: 32, ballsFaced: 28, wicketsTaken: 0, oversBowled: 0, runsConceded: 0 },
        { playerName: 'Umesh Yadav', runsScored: 0, ballsFaced: 0, wicketsTaken: 2, oversBowled: 3, runsConceded: 18 }
      ]},
      { matchIndex: 8, performances: [
        { playerName: 'Steve Smith', runsScored: 65, ballsFaced: 50, wicketsTaken: 0, oversBowled: 0, runsConceded: 0 },
        { playerName: 'Ajinkya Rahane', runsScored: 40, ballsFaced: 35, wicketsTaken: 0, oversBowled: 0, runsConceded: 0 },
        { playerName: 'Jaydev Unadkat', runsScored: 0, ballsFaced: 0, wicketsTaken: 2, oversBowled: 4, runsConceded: 28 }
      ]},
      { matchIndex: 9, performances: [
        { playerName: 'Rohit Sharma', runsScored: 55, ballsFaced: 45, wicketsTaken: 0, oversBowled: 0, runsConceded: 0 },
        { playerName: 'Hardik Pandya', runsScored: 38, ballsFaced: 32, wicketsTaken: 1, oversBowled: 2, runsConceded: 12 },
        { playerName: 'Jasprit Bumrah', runsScored: 0, ballsFaced: 0, wicketsTaken: 2, oversBowled: 4, runsConceded: 26 }
      ]}
    ];
    
    for (const matchPerf of matchesPerformance) {
      const match = allMatches[matchPerf.matchIndex];
      
      for (const perf of matchPerf.performances) {
        const playerId = playerNameToId[perf.playerName];
        if (playerId) {
          performanceData.push({
            playerId: playerId,
            matchId: match._id,
            runsScored: perf.runsScored,
            ballsFaced: perf.ballsFaced,
            wicketsTaken: perf.wicketsTaken,
            oversBowled: perf.oversBowled,
            runsConceded: perf.runsConceded,
            createdAt: now,
            updatedAt: now
          });
        }
      }
    }
    
    if (performanceData.length > 0) {
      await db.collection('performance').insertMany(performanceData);
      console.log(`✓ Inserted ${performanceData.length} performance records`);
    }
    
    console.log('\n✅ IPL 2017 dataset loaded successfully!');
    console.log(`   - Players: ${playerIds.length}`);
    console.log(`   - Matches: ${matchIds.length}`);
    console.log(`   - Performance records: ${performanceData.length}`);
    
  } catch (error) {
    console.error('❌ Error loading IPL 2017 data:', error);
    process.exit(1);
  } finally {
    if (client) {
      await client.close();
    }
  }
}

loadIPL2017Data();
