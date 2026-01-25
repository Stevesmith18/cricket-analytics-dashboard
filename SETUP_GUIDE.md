# Cricket Performance Analytics System - Setup Guide

A comprehensive web-based system for storing college cricket match performance data in MongoDB and analyzing player and team performance using statistical methods and graphical visualization.

## System Architecture

### Three-Tier Architecture
- **Presentation Layer**: React frontend with Next.js
- **Application Layer**: Express API routes built into Next.js
- **Data Layer**: MongoDB database

## Features

### Dashboard (/)
- Overview of top batsmen and bowlers
- Performance statistics and trends
- Match-wise performance visualization
- Team performance metrics

### Admin Panel (/admin)
- Add new players to the system
- Record match details
- Enter player performance data for matches

### Player Comparison (/compare)
- Compare two players side-by-side
- Batting statistics comparison
- Bowling statistics comparison
- Overall performance score comparison

## Analytics Calculations

### Batting Metrics
- **Strike Rate**: (Runs / Balls) × 100
- **Average Runs**: Total Runs / Total Matches
- **Performance Score**: (Runs × 0.6) + (Wickets × 0.4)

### Bowling Metrics
- **Economy Rate**: Runs Conceded / Overs
- **Average Wickets**: Total Wickets / Total Matches

## Database Schema

### Collections

#### 1. Players
```javascript
{
  _id: ObjectId,
  name: String,
  role: String (Batsman, Bowler, All-Rounder),
  team: String,
  jerseyNumber: Number,
  createdAt: Date,
  updatedAt: Date
}
```

#### 2. Matches
```javascript
{
  _id: ObjectId,
  opponentTeam: String,
  date: Date,
  venue: String,
  result: String (Won, Lost, Tied, No Result),
  runsScored: Number,
  runsAgainst: Number,
  createdAt: Date,
  updatedAt: Date
}
```

#### 3. Performance
```javascript
{
  _id: ObjectId,
  playerId: ObjectId (Reference to Player),
  matchId: ObjectId (Reference to Match),
  runsScored: Number,
  ballsFaced: Number,
  wicketsTaken: Number,
  oversBowled: Number,
  runsConceded: Number,
  createdAt: Date,
  updatedAt: Date
}
```

## Installation & Setup

### Prerequisites
- Node.js 18+ installed
- MongoDB instance running (local or cloud)
- npm or yarn package manager

### Step 1: Environment Setup

Create a `.env.local` file in the root directory:

```env
MONGODB_URI=mongodb://localhost:27017/cricket-analytics
```

For MongoDB Atlas (cloud):
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/cricket-analytics?retryWrites=true&w=majority
```

### Step 2: Install Dependencies

The project uses npm with auto-detection of dependencies from imports.

```bash
npm install
```

### Step 3: Initialize Database

Run the setup script to create collections and seed sample data:

```bash
node scripts/setup-mongodb.js
```

This will:
- Create Players, Matches, and Performance collections
- Set up validation schemas
- Create indexes for optimal query performance
- Insert sample data (5 players, 3 matches, 7 performance records)

### Step 4: Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

## API Endpoints

### Players
- `GET /api/players` - Get all players
- `POST /api/players` - Create a new player

### Matches
- `GET /api/matches` - Get all matches
- `POST /api/matches` - Create a new match

### Performance
- `GET /api/performance?playerId=<id>&matchId=<id>` - Get performance records
- `POST /api/performance` - Record player performance

### Analytics
- `GET /api/analytics?type=all` - Get overall analytics
- `GET /api/analytics?type=topBatsmen` - Get top batsmen
- `GET /api/analytics?type=topBowlers` - Get top bowlers
- `GET /api/analytics?type=playerStats&playerId=<id>` - Get player stats
- `GET /api/analytics?type=teamStats&team=<name>` - Get team stats

## Application Structure

```
project/
├── app/
│   ├── page.tsx              # Main dashboard
│   ├── admin/
│   │   └── page.tsx          # Admin panel
│   ├── compare/
│   │   └── page.tsx          # Player comparison
│   ├── api/
│   │   ├── players/
│   │   │   └── route.ts      # Player API
│   │   ├── matches/
│   │   │   └── route.ts      # Match API
│   │   ├── performance/
│   │   │   └── route.ts      # Performance API
│   │   ├── analytics/
│   │   │   └── route.ts      # Analytics API
│   │   └── lib/
│   │       └── mongodb.ts    # MongoDB connection
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── dashboard/
│   │   ├── dashboard.tsx     # Main dashboard component
│   │   ├── stats-card.tsx    # Stats card component
│   │   ├── player-table.tsx  # Player statistics table
│   │   └── performance-chart.tsx # Chart visualization
│   └── admin/
│       ├── player-form.tsx   # Add player form
│       ├── match-form.tsx    # Add match form
│       └── performance-form.tsx # Record performance form
├── scripts/
│   └── setup-mongodb.js      # Database setup script
└── SETUP_GUIDE.md            # This file
```

## Usage Guide

### Adding Players

1. Go to Admin Panel (`/admin`)
2. Go to "Add Player" tab
3. Fill in player details:
   - Name (required)
   - Role (Batsman, Bowler, All-Rounder)
   - Team (required)
   - Jersey Number (optional)
4. Click "Add Player"

### Recording Matches

1. Go to Admin Panel (`/admin`)
2. Go to "Add Match" tab
3. Fill in match details:
   - Opponent Team (required)
   - Match Date (required)
   - Venue (required)
   - Result
   - Runs Scored
   - Runs Against
4. Click "Add Match"

### Recording Performance

1. Go to Admin Panel (`/admin`)
2. Go to "Record Performance" tab
3. Select Player and Match
4. Enter performance metrics:
   - Runs Scored (for batsmen)
   - Balls Faced (for batsmen)
   - Wickets Taken (for bowlers)
   - Overs Bowled (for bowlers)
   - Runs Conceded (for bowlers)
5. Click "Save Performance Data"

### Viewing Analytics

**Main Dashboard**
- View top 5 batsmen and bowlers
- See overall team statistics
- Switch between Overview, Batting, and Bowling tabs

**Player Comparison**
1. Go to Player Comparison (`/compare`)
2. Select two different players
3. Click "Compare Players"
4. View detailed side-by-side comparison

## Database Queries

### Top Batsmen by Runs
```javascript
db.performance.aggregate([
  {
    $group: {
      _id: "$playerId",
      totalRuns: { $sum: "$runsScored" },
      ballsFaced: { $sum: "$ballsFaced" }
    }
  },
  { $sort: { totalRuns: -1 } },
  { $limit: 10 }
])
```

### Top Bowlers by Wickets
```javascript
db.performance.aggregate([
  {
    $group: {
      _id: "$playerId",
      totalWickets: { $sum: "$wicketsTaken" },
      runsConceded: { $sum: "$runsConceded" },
      oversBowled: { $sum: "$oversBowled" }
    }
  },
  { $sort: { totalWickets: -1 } },
  { $limit: 10 }
])
```

## Troubleshooting

### MongoDB Connection Error
- Verify MONGODB_URI environment variable is set correctly
- Check MongoDB service is running
- Ensure IP address is whitelisted (for MongoDB Atlas)

### Data Not Appearing
- Run the setup script: `node scripts/setup-mongodb.js`
- Verify data was inserted: Check MongoDB directly

### API Errors
- Check browser console for error messages
- Verify all required fields are filled in forms
- Check MongoDB logs for database errors

## Future Enhancements

1. **Authentication**: Add user login and role-based access
2. **Live Match Integration**: Real-time score updates
3. **Fitness Tracking**: Track player fitness metrics
4. **Prediction Models**: ML-based performance prediction
5. **Mobile App**: React Native mobile application
6. **Cloud Storage**: MongoDB Atlas integration
7. **Advanced Analytics**: Video analysis integration
8. **Notifications**: Real-time alerts for performance milestones

## Technology Stack

- **Frontend**: React 19, Next.js 16, Tailwind CSS v4
- **Backend**: Node.js, Express API routes
- **Database**: MongoDB with aggregation pipeline
- **Charts**: Recharts for data visualization
- **UI Components**: shadcn/ui

## License

This project is open source and available under the MIT License.

## Support

For issues or questions, please refer to the error messages in the admin panel or check the browser console for debugging information.
