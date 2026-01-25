# Cricket Performance Analytics System - Routes & Endpoints Documentation

## Frontend Routes

### Dashboard Routes

#### 1. Main Dashboard
- **Route**: `/`
- **File**: `/app/page.tsx`
- **Component**: `Dashboard`
- **Purpose**: Main analytics dashboard with performance overview
- **Features**:
  - Navigation buttons to Admin Panel and Player Comparison
  - Three tabs: Overview, Batting, Bowling
  - Overview tab shows:
    - 4 stats cards (Total Matches, Total Players, Wins, Avg Runs)
    - Bar charts for top 5 batsmen and bowlers
    - Player statistics tables
  - Batting tab shows:
    - Batting-specific stats cards
    - Top batsmen table with runs and strike rate
  - Bowling tab shows:
    - Bowling-specific stats cards
    - Top bowlers table with wickets and economy
  - Real-time data fetching from `/api/analytics`

#### 2. Admin Panel
- **Route**: `/admin`
- **File**: `/app/admin/page.tsx`
- **Purpose**: Data entry and management interface
- **Features**:
  - Three tabs: Add Player, Add Match, Record Performance
  - Player Form:
    - Fields: Name*, Role, Team*, Jersey Number
    - Validation and error handling
    - Success feedback
  - Match Form:
    - Fields: Opponent Team*, Date*, Venue*, Result, Runs Scored, Runs Against
    - Date picker for match date
    - Result dropdown (Won, Lost, Tied, No Result)
  - Performance Form:
    - Fields: Player*, Match*, Runs Scored, Balls Faced, Wickets Taken, Overs Bowled, Runs Conceded
    - Dropdowns populated from API
    - Upsert functionality (insert or update)
  - Quick links to setup instructions

#### 3. Player Comparison
- **Route**: `/compare`
- **File**: `/app/compare/page.tsx`
- **Purpose**: Side-by-side player performance comparison
- **Features**:
  - Player selection dropdowns (dropdown 1 and dropdown 2)
  - Compare button triggers analysis
  - Displays comparison sections:
    - Player info cards
    - Batting statistics table
    - Bowling statistics table
    - Overall performance metrics
  - Shows both players' stats side-by-side for easy comparison

---

## Backend API Routes

### Players API

#### 1. Get All Players
```
GET /api/players
```
- **File**: `/app/api/players/route.ts`
- **Query Parameters**: None
- **Response**: Array of player objects
- **Status**: 200 OK
- **Example Response**:
```json
[
  {
    "_id": "507f1f77bcf86cd799439011",
    "name": "Rohit Sharma",
    "role": "Batsman",
    "team": "College A",
    "jerseyNumber": 1,
    "createdAt": "2024-01-15T10:00:00Z",
    "updatedAt": "2024-01-15T10:00:00Z"
  }
]
```

#### 2. Create New Player
```
POST /api/players
```
- **File**: `/app/api/players/route.ts`
- **Headers**: `Content-Type: application/json`
- **Request Body**:
```json
{
  "name": "Rohit Sharma",
  "role": "Batsman",
  "team": "College A",
  "jerseyNumber": 1
}
```
- **Validation**:
  - `name` (required): string
  - `role` (required): "Batsman" | "Bowler" | "All-Rounder"
  - `team` (required): string
  - `jerseyNumber` (optional): integer
- **Response**: Created player object with `_id`
- **Status**: 201 Created or 400 Bad Request

---

### Matches API

#### 1. Get All Matches
```
GET /api/matches
```
- **File**: `/app/api/matches/route.ts`
- **Response**: Array of match objects sorted by date (newest first)
- **Status**: 200 OK
- **Example Response**:
```json
[
  {
    "_id": "507f1f77bcf86cd799439012",
    "opponentTeam": "College B",
    "date": "2024-01-15T00:00:00Z",
    "venue": "Campus Ground 1",
    "result": "Won",
    "runsScored": 180,
    "runsAgainst": 165,
    "createdAt": "2024-01-15T10:00:00Z",
    "updatedAt": "2024-01-15T10:00:00Z"
  }
]
```

#### 2. Create New Match
```
POST /api/matches
```
- **File**: `/app/api/matches/route.ts`
- **Headers**: `Content-Type: application/json`
- **Request Body**:
```json
{
  "opponentTeam": "College B",
  "date": "2024-01-15",
  "venue": "Campus Ground 1",
  "result": "Won",
  "runsScored": 180,
  "runsAgainst": 165
}
```
- **Validation**:
  - `opponentTeam` (required): string
  - `date` (required): ISO date string
  - `venue` (required): string
  - `result` (optional): "Won" | "Lost" | "Tied" | "No Result"
  - `runsScored` (optional): integer
  - `runsAgainst` (optional): integer
- **Response**: Created match object
- **Status**: 201 Created or 400 Bad Request

---

### Performance API

#### 1. Get Performance Records
```
GET /api/performance?playerId=<id>&matchId=<id>
```
- **File**: `/app/api/performance/route.ts`
- **Query Parameters**:
  - `playerId` (optional): Filter by player
  - `matchId` (optional): Filter by match
- **Response**: Array of performance records
- **Status**: 200 OK
- **Example Response**:
```json
[
  {
    "_id": "507f1f77bcf86cd799439013",
    "playerId": "507f1f77bcf86cd799439011",
    "matchId": "507f1f77bcf86cd799439012",
    "runsScored": 45,
    "ballsFaced": 38,
    "wicketsTaken": 0,
    "oversBowled": 0,
    "runsConceded": 0,
    "createdAt": "2024-01-15T10:00:00Z",
    "updatedAt": "2024-01-15T10:00:00Z"
  }
]
```

#### 2. Record Performance (Create or Update)
```
POST /api/performance
```
- **File**: `/app/api/performance/route.ts`
- **Headers**: `Content-Type: application/json`
- **Request Body**:
```json
{
  "playerId": "507f1f77bcf86cd799439011",
  "matchId": "507f1f77bcf86cd799439012",
  "runsScored": 45,
  "ballsFaced": 38,
  "wicketsTaken": 0,
  "oversBowled": 0,
  "runsConceded": 0
}
```
- **Validation**:
  - `playerId` (required): MongoDB ObjectId
  - `matchId` (required): MongoDB ObjectId
  - All numeric fields default to 0 if not provided
- **Behavior**:
  - If record exists: Updates existing record
  - If record doesn't exist: Creates new record
- **Response**: Performance object with `_id`
- **Status**: 201 Created (new) or 200 OK (updated)

---

### Analytics API

#### 1. Get Overall Analytics
```
GET /api/analytics?type=all&team=<optional>
```
- **File**: `/app/api/analytics/route.ts`
- **Query Parameters**:
  - `type` (optional): "all" (default)
  - `team` (optional): Filter by team name
- **Response**: Object with `topBatsmen` and `topBowlers` arrays
- **Returns**: Top 5 batsmen and bowlers
- **Status**: 200 OK

#### 2. Get Top Batsmen
```
GET /api/analytics?type=topBatsmen&team=<optional>
```
- **Query Parameters**:
  - `type` (required): "topBatsmen"
  - `team` (optional): Filter by team
- **Response**: Array of top 10 batsmen
- **Example Response**:
```json
[
  {
    "_id": "507f1f77bcf86cd799439011",
    "name": "Rohit Sharma",
    "role": "Batsman",
    "team": "College A",
    "totalRuns": 250,
    "totalMatches": 4,
    "strikeRate": 145.35
  }
]
```
- **Calculated Fields**:
  - `totalRuns`: Sum of all runs scored
  - `totalMatches`: Number of matches played
  - `strikeRate`: (totalRuns / ballsFaced) × 100

#### 3. Get Top Bowlers
```
GET /api/analytics?type=topBowlers&team=<optional>
```
- **Query Parameters**:
  - `type` (required): "topBowlers"
  - `team` (optional): Filter by team
- **Response**: Array of top 10 bowlers
- **Example Response**:
```json
[
  {
    "_id": "507f1f77bcf86cd799439001",
    "name": "Jasprit Bumrah",
    "role": "Bowler",
    "team": "College A",
    "totalWickets": 12,
    "totalMatches": 4,
    "economy": 7.25
  }
]
```
- **Calculated Fields**:
  - `totalWickets`: Sum of wickets taken
  - `totalMatches`: Number of matches bowled
  - `economy`: runsConceded / oversBowled

#### 4. Get Individual Player Stats
```
GET /api/analytics?type=playerStats&playerId=<id>
```
- **Query Parameters**:
  - `type` (required): "playerStats"
  - `playerId` (required): MongoDB ObjectId
- **Response**: Single player statistics object
- **Example Response**:
```json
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
- **Calculated Fields**:
  - `performanceScore`: (totalRuns × 0.6) + (totalWickets × 0.4)
  - `averageRuns`: totalRuns / totalMatches
  - `averageWickets`: totalWickets / totalMatches

#### 5. Get Team Stats
```
GET /api/analytics?type=teamStats&team=<name>
```
- **Query Parameters**:
  - `type` (required): "teamStats"
  - `team` (required): Team name
- **Response**: Team statistics object
- **Example Response**:
```json
{
  "team": "College A",
  "totalRuns": 1965,
  "totalWickets": 45,
  "totalMatches": 12,
  "totalPlayers": 28,
  "averageRunsPerMatch": 163.75
}
```

---

## Error Handling

### Error Response Format
```json
{
  "error": "Description of what went wrong"
}
```

### Common Error Status Codes

| Status | Scenario |
|--------|----------|
| 400 | Missing required fields or invalid input |
| 500 | Server error or database connection issue |
| 200 | Success |
| 201 | Resource created successfully |

### Example Error Response
```json
{
  "error": "Missing required fields: playerId and matchId"
}
```

---

## Database Connection

### MongoDB Connection
- **File**: `/app/api/lib/mongodb.ts`
- **Connection**: Singleton pattern to reuse connections
- **Database Name**: `cricket-analytics`
- **Collections**: `players`, `matches`, `performance`

---

## Usage Examples

### Example 1: Add a Player
```bash
curl -X POST http://localhost:3000/api/players \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Rajat Patidar",
    "role": "Batsman",
    "team": "College A",
    "jerseyNumber": 10
  }'
```

### Example 2: Record Match Performance
```bash
curl -X POST http://localhost:3000/api/performance \
  -H "Content-Type: application/json" \
  -d '{
    "playerId": "507f1f77bcf86cd799439011",
    "matchId": "507f1f77bcf86cd799439012",
    "runsScored": 65,
    "ballsFaced": 45,
    "wicketsTaken": 0,
    "oversBowled": 0,
    "runsConceded": 0
  }'
```

### Example 3: Get Top Batsmen
```bash
curl http://localhost:3000/api/analytics?type=topBatsmen
```

### Example 4: Get Player Comparison Stats
```bash
curl http://localhost:3000/api/analytics?type=playerStats&playerId=507f1f77bcf86cd799439011
```

---

## Rate Limiting

Currently, there is no rate limiting implemented. For production deployment, consider:
- Add rate limiting middleware
- Use tools like express-rate-limit
- Implement API key authentication

---

## API Versioning

Current API Version: **v1** (implied in routes)

For future versions, routes can be structured as:
- `/api/v1/players`
- `/api/v2/players`

---

**Documentation Version**: 1.0  
**Last Updated**: January 2026
