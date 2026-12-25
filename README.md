# Cricket Analytics Dashboard

A web app for recording cricket performances and comparing players. It comes with IPL-style sample data so you can try it straight away.

There is no live demo at the moment. To see it working, run it on your computer with the steps below.

## Features

- **Dashboard:** overall statistics, top batsmen and bowlers, and performance charts
- **Compare:** two players side by side
- **Admin:** forms for adding players, matches and performances
- **API:** the same data as JSON

## About the data

The sample data has 8 teams, 64 squad entries, 10 matches and 30 performance records. It uses real player and team names, but **it is not an accurate record of IPL 2017**. For example, it includes two teams that didn't play that season, and player roles are assigned at random. Use it to try the app, not to draw conclusions about players.

## Run it

You need [Node.js](https://nodejs.org) 20.9 or newer, [pnpm](https://pnpm.io) and a [MongoDB](https://www.mongodb.com) database, either on your computer or on MongoDB Atlas.

1. Get the code and install the packages:

   ```
   git clone https://github.com/Stevesmith18/cricket-analytics-dashboard.git
   cd cricket-analytics-dashboard
   pnpm install
   ```

2. Create a file called `.env.local`:

   ```
   MONGODB_URI=mongodb://localhost:27017/cricket-analytics
   ```

3. Create the collections and load the sample data:

   ```
   node scripts/setup-mongodb.js
   node scripts/load-ipl2017.js
   ```

   These scripts **delete any players, matches and performances** already in the `cricket-analytics` database. They don't read `.env.local`, so if your database isn't on your computer, set `MONGODB_URI` in the terminal first.

4. Start the app and open http://localhost:3000:

   ```
   pnpm dev
   ```

To start again with an empty database, run `node scripts/reset-db.js`, then repeat step 3.

## API

| Request | What it does |
| --- | --- |
| `GET` or `POST /api/players` | List or add players |
| `GET` or `POST /api/matches` | List or add matches |
| `GET` or `POST /api/performance` | List or add performances |
| `GET /api/analytics` | Overall statistics |
| `GET /api/analytics?type=topBatsmen` | Top 10 batsmen |
| `GET /api/analytics?type=topBowlers` | Top 10 bowlers |
| `GET /api/analytics?type=playerStats&playerId=<id>` | One player's statistics |
| `GET /api/analytics?type=teamStats&team=<name>` | One team's statistics |

Strike rate is runs per 100 balls, and economy is runs conceded per over.

## Before you put it online

- The admin page and the API have no login, so anyone who can open the site can add data.
- Set your own `SETUP_TOKEN`. Otherwise the `/api/setup` routes accept a default token that is visible in this code.

[DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md) covers deploying to Vercel, and [ARCHITECTURE.md](ARCHITECTURE.md) describes how the parts fit together.

## Built with

Next.js, React, TypeScript, Tailwind CSS, Radix UI, Recharts and MongoDB.
