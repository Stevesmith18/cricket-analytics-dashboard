# Cricket Performance Analytics System - Architecture Documentation

## System Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                    PRESENTATION LAYER                           │
│                     (React / Next.js)                           │
├─────────────────────────────────────────────────────────────────┤
│  Dashboard (/)  │  Admin Panel (/admin)  │  Comparison (/compare)│
│  - Overview     │  - Add Player Form     │  - Player Selection   │
│  - Batting      │  - Add Match Form      │  - Stats Comparison   │
│  - Bowling      │  - Performance Form    │  - Analysis Tables    │
└────────────────────────────┬────────────────────────────────────┘
                             │
                    HTTP/JSON Requests
                             │
┌────────────────────────────▼────────────────────────────────────┐
│                APPLICATION LAYER                                │
│           (Express API Routes in Next.js)                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  /api/players          /api/matches          /api/performance  │
│  - GET (list)          - GET (list)          - GET (filter)    │
│  - POST (create)       - POST (create)       - POST (record)   │
│                                                                 │
│  /api/analytics                                                │
│  - GET ?type=all (overall stats)                               │
│  - GET ?type=topBatsmen (top 10 batsmen)                       │
│  - GET ?type=topBowlers (top 10 bowlers)                       │
│  - GET ?type=playerStats (individual player)                   │
│  - GET ?type=teamStats (team statistics)                       │
│                                                                 │
└────────────────────────────┬────────────────────────────────────┘
                             │
                    Query & Aggregation
                             │
┌────────────────────────────▼────────────────────────────────────┐
│                    DATA LAYER                                   │
│              (MongoDB Database)                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────┐   ┌──────────────┐   ┌──────────────┐       │
│  │   Players    │   │   Matches    │   │ Performance  │       │
│  ├──────────────┤   ├──────────────┤   ├──────────────┤       │
│  │ _id          │   │ _id          │   │ _id          │       │
│  │ name         │   │ opponentTeam │   │ playerId ────┼──────┐│
│  │ role         │   │ date         │   │ matchId ──────┼───┐  ││
│  │ team         │   │ venue        │   │ runsScored   │ │  ││
│  │ jerseyNumber │   │ result       │   │ ballsFaced   │ │  ││
│  │ createdAt    │   │ runsScored   │   │ wicketsTaken │ │  ││
│  │ updatedAt    │   │ runsAgainst  │   │ oversBowled  │ │  ││
│  │              │   │ createdAt    │   │ runsConceded │ │  ││
│  │              │   │ updatedAt    │   │ createdAt    │ │  ││
│  │              │   │              │   │ updatedAt    │ │  ││
│  └──────────────┘   └──────────────┘   └──────────────┘ │  ││
│        ▲                    ▲                │             │  ││
│        └────────────────────┴─────────────────┘           │  ││
│                                                            └──┘│
│  Indexes:                                                     │
│  - players(team, role, name-text)                            │
│  - matches(date, opponentTeam)                               │
│  - performance(playerId, matchId, unique)                    │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

## Data Flow Diagram

### Adding Player Performance

```
┌─────────────────┐
│  Admin selects  │
│ Player & Match  │
└────────┬────────┘
         │
         ▼
┌─────────────────────────────────┐
│  Performance Form               │
│  - Runs Scored                  │
│  - Balls Faced                  │
│  - Wickets Taken                │
│  - Overs Bowled                 │
│  - Runs Conceded                │
└────────┬────────────────────────┘
         │
         ▼
┌─────────────────────────────────┐
│  POST /api/performance          │
│  Validation & Processing        │
└────────┬────────────────────────┘
         │
         ▼
┌─────────────────────────────────┐
│  MongoDB Performance Collection  │
│  - Insert or Update Record      │
└────────┬────────────────────────┘
         │
         ▼
┌─────────────────────────────────┐
│  GET /api/analytics             │
│  - Recalculate Stats            │
│  - Update Rankings              │
└────────┬────────────────────────┘
         │
         ▼
┌─────────────────────────────────┐
│  Dashboard Updated              │
│  - Top Batsmen/Bowlers          │
│  - Performance Charts           │
│  - Statistics Tables            │
└─────────────────────────────────┘
```

### Analytics Calculation Flow

```
┌────────────────────────────────────────────┐
│  /api/analytics Request                    │
│  ?type=topBatsmen&team=optional            │
└────────────┬─────────────────────────────┘
             │
             ▼
┌────────────────────────────────────────────┐
│  MongoDB Aggregation Pipeline              │
├────────────────────────────────────────────┤
│ 1. $group - Aggregate by playerId:         │
│    - totalRuns: sum(runsScored)            │
│    - totalMatches: count()                 │
│    - ballsFaced: sum(ballsFaced)           │
│                                            │
│ 2. $lookup - Join with Players collection: │
│    - Get player name, role, team           │
│                                            │
│ 3. $addFields - Calculate:                 │
│    - strikeRate = (runs/balls) × 100       │
│    - averageRuns = runs/matches            │
│                                            │
│ 4. $match - Filter by team (optional)      │
│                                            │
│ 5. $sort - Sort by totalRuns descending    │
│                                            │
│ 6. $limit - Top 10 players                 │
│                                            │
│ 7. $project - Return selected fields       │
└────────────┬─────────────────────────────┘
             │
             ▼
┌────────────────────────────────────────────┐
│  JSON Response                             │
│  [                                         │
│    {                                       │
│      name: "Rohit Sharma",                 │
│      totalRuns: 250,                       │
│      strikeRate: 145.5,                    │
│      averageRuns: 62.5,                    │
│      ...                                   │
│    },                                      │
│    ...                                     │
│  ]                                         │
└────────────┬─────────────────────────────┘
             │
             ▼
┌────────────────────────────────────────────┐
│  Dashboard Component                       │
│  - Display in Table                        │
│  - Show in Chart                           │
│  - Update Stats Cards                      │
└────────────────────────────────────────────┘
```

## Component Hierarchy

```
App (Root Layout)
├── Dashboard
│   ├── Header
│   │   ├── Title
│   │   └── Navigation (Compare, Admin buttons)
│   ├── Tabs (Overview, Batting, Bowling)
│   └── Tab Content
│       ├── StatsCard (x4)
│       ├── PerformanceChart (x2)
│       └── PlayerTable (x2)
│
├── Admin Page
│   ├── Header
│   ├── Tabs (Players, Matches, Performance)
│   └── Forms
│       ├── PlayerForm
│       ├── MatchForm
│       └── PerformanceForm
│
└── Compare Page
    ├── Header
    ├── Player Selection
    └── Comparison Results
        ├── Player Info (x2)
        ├── Batting Stats Table
        ├── Bowling Stats Table
        └── Performance Metrics
```

## API Request/Response Examples

### Add Player Performance
```javascript
// Request
POST /api/performance
Content-Type: application/json

{
  "playerId": "507f1f77bcf86cd799439011",
  "matchId": "507f1f77bcf86cd799439012",
  "runsScored": 45,
  "ballsFaced": 38,
  "wicketsTaken": 0,
  "oversBowled": 0,
  "runsConceded": 0
}

// Response (201 Created)
{
  "_id": "507f1f77bcf86cd799439013",
  "playerId": "507f1f77bcf86cd799439011",
  "matchId": "507f1f77bcf86cd799439012",
  "runsScored": 45,
  "ballsFaced": 38,
  "wicketsTaken": 0,
  "oversBowled": 0,
  "runsConceded": 0,
  "createdAt": "2024-01-15T10:30:00Z",
  "updatedAt": "2024-01-15T10:30:00Z"
}
```

### Get Top Batsmen
```javascript
// Request
GET /api/analytics?type=topBatsmen

// Response (200 OK)
[
  {
    "_id": "507f1f77bcf86cd799439011",
    "name": "Rohit Sharma",
    "role": "Batsman",
    "team": "College A",
    "totalRuns": 250,
    "totalMatches": 4,
    "strikeRate": 145.35
  },
  {
    "_id": "507f1f77bcf86cd799439014",
    "name": "Virat Kohli",
    "role": "All-Rounder",
    "team": "College A",
    "totalRuns": 165,
    "totalMatches": 3,
    "strikeRate": 127.91
  },
  ...
]
```

### Compare Two Players
```javascript
// Request
GET /api/analytics?type=playerStats&playerId=507f1f77bcf86cd799439011

// Response
{
  "_id": "507f1f77bcf86cd799439011",
  "name": "Rohit Sharma",
  "role": "Batsman",
  "team": "College A",
  "totalRuns": 250,
  "totalWickets": 0,
  "totalMatches": 4,
  "strikeRate": 145.35,
  "economy": 0,
  "performanceScore": 150,
  "averageRuns": 62.5,
  "averageWickets": 0
}
```

## Database Indexing Strategy

### Players Collection Indexes
```javascript
// Search by team for team-specific analytics
db.players.createIndex({ team: 1 })

// Filter by role
db.players.createIndex({ role: 1 })

// Text search for player names
db.players.createIndex({ name: "text" })
```

### Matches Collection Indexes
```javascript
// Sort matches by date (most recent first)
db.matches.createIndex({ date: -1 })

// Find matches by opponent
db.matches.createIndex({ opponentTeam: 1 })
```

### Performance Collection Indexes
```javascript
// Get all performances for a player
db.performance.createIndex({ playerId: 1 })

// Get all performances in a match
db.performance.createIndex({ matchId: 1 })

// Unique constraint on player-match combination
db.performance.createIndex(
  { playerId: 1, matchId: 1 },
  { unique: true }
)

// Sort performances by date
db.performance.createIndex({ createdAt: -1 })
```

## Security Considerations

1. **Input Validation**: All inputs are validated before database operations
2. **Parameterized Queries**: MongoDB prevents injection attacks with built-in parameterization
3. **Type Safety**: TypeScript catches many potential errors at compile time
4. **Error Handling**: Sensitive error messages are not exposed to clients
5. **CORS**: Can be configured in Next.js for cross-origin requests

## Performance Optimizations

1. **Aggregation Pipeline**: Efficient MongoDB server-side calculations
2. **Indexes**: Strategic indexing on frequently queried fields
3. **Caching**: Can be added with tools like Redis
4. **Client-side Rendering**: React component rendering optimization
5. **API Response Limiting**: Pagination can be added for large datasets

## Scalability Considerations

1. **MongoDB Clustering**: Support for replica sets and sharding
2. **Load Balancing**: Deployable on multiple instances
3. **Database Optimization**: Ready for production MongoDB setup
4. **Horizontal Scaling**: Stateless API design allows horizontal scaling
5. **CDN**: Can serve static assets through CDN

---

**Architecture Version**: 1.0  
**Last Updated**: January 2026
