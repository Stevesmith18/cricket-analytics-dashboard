# 🏏 Cricket Analytics Dashboard

A full-stack web application for college cricket performance analytics with IPL 2017 dataset.

[![Built with Next.js](https://img.shields.io/badge/Built%20with-Next.js-black?logo=next.js)](https://nextjs.org/)
[![MongoDB](https://img.shields.io/badge/Database-MongoDB-green?logo=mongodb)](https://www.mongodb.com/)
[![Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-black?logo=vercel)](https://vercel.com/)
[![TypeScript](https://img.shields.io/badge/Language-TypeScript-blue?logo=typescript)](https://www.typescriptlang.org/)

## 📋 Table of Contents

- [Features](#features)
- [Demo](#demo)
- [Technology Stack](#technology-stack)
- [Quick Start](#quick-start)
- [Deployment](#deployment)
- [Project Structure](#project-structure)
- [API Endpoints](#api-endpoints)
- [Database Schema](#database-schema)
- [Contributing](#contributing)
- [License](#license)

## ✨ Features

### Dashboard
- 📊 Real-time performance statistics
- 📈 Top 5 batsmen and bowlers rankings
- 📉 Performance trends and analytics
- 🎯 Player comparison tools
- 📱 Responsive design (mobile-friendly)

### Admin Panel
- ➕ Add new players
- 🎮 Record match details
- 📝 Log player performance
- ✅ Form validation and error handling

### Analytics
- 🏆 Strike rate calculations
- 🎯 Economy rate metrics
- 📊 Batting and bowling statistics
- 🔝 Player rankings and ratings

### Data
- 🏏 IPL 2017 dataset (64 players, 8 teams, 10 matches)
- 📈 30 sample performance records
- 🔄 Easily extensible for more data

## 🎯 Demo

**Live Demo**: [cricket-analytics.vercel.app](https://cricket-analytics.vercel.app)

### Features Demo:
- **Dashboard**: View overall statistics and top performers
- **Admin Panel**: Add new players and record matches
- **Compare**: Compare two players side-by-side
- **API**: RESTful endpoints for all data operations

## 🛠 Technology Stack

### Frontend
- **Framework**: Next.js 16 with TypeScript
- **UI Library**: React 19
- **Styling**: Tailwind CSS
- **Components**: Radix UI (30+ components)
- **Charts**: Recharts for data visualization
- **Form Handling**: React Hook Form with Zod validation

### Backend
- **API**: Next.js API Routes
- **Runtime**: Node.js 18+
- **Language**: TypeScript

### Database
- **Primary**: MongoDB (Cloud: MongoDB Atlas)
- **Connection**: MongoDB Driver 7.0

### Deployment
- **Hosting**: Vercel (Serverless)
- **CI/CD**: GitHub + Vercel integration
- **Package Manager**: pnpm

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or MongoDB Atlas)
- pnpm or npm

### Local Development

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/cricket-analytics-dashboard.git
cd cricket-analytics-dashboard
```

2. **Install dependencies**
```bash
pnpm install
```

3. **Configure environment**
Create `.env.local`:
```env
MONGODB_URI=mongodb://localhost:27017/cricket-analytics
```

4. **Setup database**
```bash
node scripts/setup-mongodb.js
node scripts/load-ipl2017.js
```

5. **Start development server**
```bash
pnpm dev
```

6. **Open in browser**
```
http://localhost:3000
```

## 🌐 Deployment

### Deploy to Vercel (Recommended)

1. **Push to GitHub**
```bash
git remote add origin https://github.com/yourusername/cricket-analytics-dashboard.git
git branch -M main
git push -u origin main
```

Or use the deployment script:
```bash
# Windows
.\deploy.ps1 -GitHubRepo https://github.com/yourusername/cricket-analytics-dashboard.git

# Linux/macOS
./deploy.sh https://github.com/yourusername/cricket-analytics-dashboard.git
```

2. **Deploy on Vercel**
- Go to [vercel.com](https://vercel.com)
- Click "New Project"
- Select your GitHub repository
- Add environment variables:
  - `MONGODB_URI`: Your MongoDB Atlas connection string
- Click "Deploy"

3. **Initialize Database**
```bash
curl -X POST https://your-app.vercel.app/api/setup \
  -H "Authorization: Bearer cricket-setup-2024" \
  -H "Content-Type: application/json"

curl -X POST https://your-app.vercel.app/api/setup/load-data \
  -H "Authorization: Bearer cricket-setup-2024" \
  -H "Content-Type: application/json"
```

### Set Up MongoDB Atlas

1. Go to [mongodb.com/cloud](https://www.mongodb.com/cloud)
2. Create a cluster (free tier available)
3. Create database user and password
4. Whitelist IP: 0.0.0.0/0
5. Get connection string: `mongodb+srv://username:password@cluster.mongodb.net/cricket-analytics`

For detailed deployment instructions, see [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md).

## 📁 Project Structure

```
cricket-analytics-dashboard/
├── app/
│   ├── layout.tsx              # Root layout
│   ├── page.tsx                # Dashboard page
│   ├── admin/page.tsx          # Admin panel
│   ├── compare/page.tsx        # Player comparison
│   ├── globals.css             # Global styles
│   └── api/
│       ├── players/route.ts    # Player CRUD endpoints
│       ├── matches/route.ts    # Match endpoints
│       ├── performance/        # Performance endpoints
│       ├── analytics/          # Analytics endpoints
│       ├── setup/              # Database setup endpoints
│       └── lib/mongodb.ts      # MongoDB connection
├── components/
│   ├── dashboard/              # Dashboard components
│   ├── admin/                  # Admin form components
│   └── ui/                     # Reusable UI components
├── scripts/
│   ├── setup-mongodb.js        # Database setup
│   ├── load-ipl2017.js        # IPL 2017 data loader
│   └── reset-db.js            # Database reset
├── public/                     # Static assets
├── styles/                     # Global styles
└── package.json
```

## 📡 API Endpoints

### Players
```bash
GET    /api/players              # Get all players
POST   /api/players              # Add new player
```

### Matches
```bash
GET    /api/matches              # Get all matches
POST   /api/matches              # Add new match
```

### Performance
```bash
GET    /api/performance          # Get performance records
POST   /api/performance          # Add performance record
```

### Analytics
```bash
GET    /api/analytics?type=all            # Overall stats
GET    /api/analytics?type=topBatsmen     # Top 10 batsmen
GET    /api/analytics?type=topBowlers     # Top 10 bowlers
GET    /api/analytics?type=playerStats&playerId=<id>   # Player stats
GET    /api/analytics?type=teamStats      # Team statistics
```

### Setup (Production)
```bash
POST   /api/setup                # Initialize database
POST   /api/setup/load-data      # Load IPL 2017 data
```

## 📊 Database Schema

### Players Collection
```javascript
{
  _id: ObjectId,
  name: String,
  role: String,        // Batsman, Bowler, All-Rounder
  team: String,
  jerseyNumber: Number,
  createdAt: Date,
  updatedAt: Date
}
```

### Matches Collection
```javascript
{
  _id: ObjectId,
  opponentTeam: String,
  date: Date,
  venue: String,
  result: String,       // Won, Lost, Tied, No Result
  runsScored: Number,
  runsAgainst: Number,
  createdAt: Date,
  updatedAt: Date
}
```

### Performance Collection
```javascript
{
  _id: ObjectId,
  playerId: ObjectId,   // Reference to Player
  matchId: ObjectId,    // Reference to Match
  runsScored: Number,
  ballsFaced: Number,
  wicketsTaken: Number,
  oversBowled: Number,
  runsConceded: Number,
  createdAt: Date,
  updatedAt: Date
}
```

## 📈 Analytics Calculations

### Batting Metrics
- **Strike Rate**: (Runs / Balls) × 100
- **Average Runs**: Total Runs / Total Matches
- **Performance Score**: (Runs × 0.6) + (Wickets × 0.4)

### Bowling Metrics
- **Economy Rate**: Runs Conceded / Overs
- **Average Wickets**: Total Wickets / Total Matches

## 🧪 Testing

```bash
# Run local server
pnpm dev

# Test API endpoints
curl http://localhost:3000/api/players
curl http://localhost:3000/api/analytics?type=all

# Build for production
pnpm build

# Start production server
pnpm start
```

## 📝 Available Scripts

```bash
pnpm dev          # Start development server
pnpm build        # Build for production
pnpm start        # Start production server
pnpm lint         # Run ESLint
```

## 🔒 Security Considerations

- ✅ Environment variables for sensitive data
- ✅ MongoDB connection pooling
- ✅ Input validation on all endpoints
- ✅ CORS headers configured
- ✅ API error handling
- ✅ Setup endpoint protection (Bearer token)

## 📚 Documentation

- [SETUP_GUIDE.md](SETUP_GUIDE.md) - Detailed setup instructions
- [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md) - Deployment procedures
- [ARCHITECTURE.md](ARCHITECTURE.md) - System architecture
- [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) - Project overview

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see LICENSE file for details.

## 🙏 Acknowledgments

- IPL 2017 dataset
- Next.js team for excellent framework
- Vercel for deployment platform
- MongoDB for database
- Radix UI for component library
- All contributors and supporters

## 📧 Support

For issues and questions:
- Create an issue on [GitHub Issues](https://github.com/yourusername/cricket-analytics-dashboard/issues)
- Check [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md) for troubleshooting

---

**Built with ❤️ for cricket analytics**

Last Updated: January 2026
