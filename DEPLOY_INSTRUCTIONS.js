#!/usr/bin/env node

/**
 * Cricket Analytics Dashboard - Deployment Instructions
 * 
 * This document provides step-by-step instructions for deploying the project
 * to production using Vercel, the recommended deployment platform for Next.js.
 * 
 * Platform: Vercel (Recommended)
 * Alternative: Netlify, AWS, DigitalOcean, Railway, Render
 * 
 * Estimated deployment time: 10-15 minutes
 * 
 * Follow these steps in order:
 */

const DEPLOYMENT_STEPS = [
  {
    step: 1,
    title: "Create GitHub Repository",
    description: "Set up a GitHub repository to host your code",
    actions: [
      "1. Go to https://github.com/new",
      "2. Create new repository 'cricket-analytics-dashboard'",
      "3. Choose Public or Private",
      "4. Click 'Create repository'",
      "5. Copy the repository URL"
    ],
    commands: [
      "git remote add origin https://github.com/YOUR_USERNAME/cricket-analytics-dashboard.git",
      "git branch -M main",
      "git push -u origin main"
    ]
  },
  {
    step: 2,
    title: "Set Up MongoDB Atlas",
    description: "Create a cloud MongoDB database for production",
    actions: [
      "1. Go to https://www.mongodb.com/cloud",
      "2. Sign up for free account or log in",
      "3. Create a new cluster (free tier available)",
      "4. Wait for cluster to initialize (~10 minutes)",
      "5. Click 'Connect' → 'Drivers'",
      "6. Create database user with username and password",
      "7. Add network access: IP 0.0.0.0/0 (for serverless)",
      "8. Get connection string:",
      "   Format: mongodb+srv://username:password@cluster.mongodb.net/cricket-analytics?retryWrites=true&w=majority"
    ],
    notes: [
      "⚠️  Important: Use 0.0.0.0/0 for Vercel deployment",
      "✅ Connection string will be used as MONGODB_URI environment variable"
    ]
  },
  {
    step: 3,
    title: "Deploy on Vercel",
    description: "Deploy the application to Vercel with one click",
    actions: [
      "1. Go to https://vercel.com",
      "2. Click 'Sign Up' or 'Log In'",
      "3. Choose 'Continue with GitHub'",
      "4. Authorize Vercel to access GitHub",
      "5. Go to Vercel Dashboard",
      "6. Click 'New Project'",
      "7. Select 'cricket-analytics-dashboard' repository",
      "8. Framework preset should be 'Next.js' (auto-detected)",
      "9. Click 'Continue'",
      "10. On 'Configure Project' page:",
      "    - Build Command: pnpm build",
      "    - Output Directory: .next",
      "    - Install Command: pnpm install",
      "11. Scroll to 'Environment Variables'",
      "12. Add new variable:",
      "    Name: MONGODB_URI",
      "    Value: [Your MongoDB Atlas connection string]",
      "13. Click 'Deploy'",
      "14. Wait for deployment to complete (~5-10 minutes)"
    ],
    notes: [
      "✅ Vercel will automatically build and deploy on every git push",
      "✅ You'll get a URL like: https://cricket-analytics-dashboard.vercel.app",
      "⏱️  First deployment takes 5-10 minutes, subsequent ones are faster"
    ]
  },
  {
    step: 4,
    title: "Initialize Database",
    description: "Set up MongoDB collections and load IPL 2017 data",
    actions: [
      "After deployment completes, initialize your database:",
      "",
      "Option A: Using curl commands",
      "1. Replace YOUR_APP_URL with your Vercel deployment URL",
      "2. Run the setup endpoint:",
      "",
      "   curl -X POST https://YOUR_APP_URL/api/setup \\",
      "     -H 'Authorization: Bearer cricket-setup-2024' \\",
      "     -H 'Content-Type: application/json'",
      "",
      "3. Run the data loader endpoint:",
      "",
      "   curl -X POST https://YOUR_APP_URL/api/setup/load-data \\",
      "     -H 'Authorization: Bearer cricket-setup-2024' \\",
      "     -H 'Content-Type: application/json'",
      "",
      "Option B: Using Vercel CLI locally",
      "1. Set MongoDB URI environment variable",
      "2. Run: node scripts/load-ipl2017.js"
    ],
    notes: [
      "✅ This creates collections with proper indexes",
      "✅ Loads 64 players, 10 matches, and 30 performance records",
      "🔒 Protected by Bearer token for security"
    ]
  },
  {
    step: 5,
    title: "Verify Deployment",
    description: "Test that everything is working correctly",
    actions: [
      "1. Open your app in browser:",
      "   https://YOUR_APP_URL",
      "",
      "2. Verify the dashboard loads with data",
      "",
      "3. Test API endpoints:",
      "   https://YOUR_APP_URL/api/players",
      "   https://YOUR_APP_URL/api/analytics?type=topBatsmen",
      "",
      "4. Test admin panel:",
      "   https://YOUR_APP_URL/admin",
      "",
      "5. Test comparison page:",
      "   https://YOUR_APP_URL/compare"
    ],
    notes: [
      "✅ All pages should load without errors",
      "✅ Data should be visible on dashboard",
      "✅ API endpoints should return JSON"
    ]
  },
  {
    step: 6,
    title: "Configure Custom Domain (Optional)",
    description: "Set up a custom domain for your application",
    actions: [
      "1. In Vercel Dashboard, go to Project Settings",
      "2. Click 'Domains'",
      "3. Enter your custom domain (e.g., cricket-analytics.com)",
      "4. Click 'Add'",
      "5. Follow DNS configuration instructions for your domain provider",
      "6. Wait 5-48 hours for DNS propagation",
      "7. Vercel will automatically provision SSL certificate"
    ],
    notes: [
      "Optional step - your Vercel URL works fine without this",
      "✅ HTTPS is included automatically"
    ]
  },
  {
    step: 7,
    title: "Set Up Monitoring (Optional)",
    description: "Monitor your application for errors and performance",
    actions: [
      "1. In Vercel Dashboard, check 'Analytics' section",
      "2. Set up error alerts (optional)",
      "3. Enable 'Performance' monitoring",
      "4. Review function execution metrics regularly"
    ],
    notes: [
      "Optional but recommended for production",
      "✅ Helps identify performance issues early"
    ]
  }
];

const ENVIRONMENT_VARIABLES = {
  "MONGODB_URI": {
    description: "MongoDB Atlas connection string",
    example: "mongodb+srv://username:password@cluster.mongodb.net/cricket-analytics?retryWrites=true&w=majority",
    required: true,
    production: true
  },
  "SETUP_TOKEN": {
    description: "Bearer token for setup endpoints (security)",
    example: "cricket-setup-2024",
    required: false,
    default: "cricket-setup-2024",
    production: false
  }
};

const VERIFICATION_CHECKLIST = [
  "☐ GitHub repository created and code pushed",
  "☐ MongoDB Atlas cluster created",
  "☐ MongoDB user with password created",
  "☐ IP whitelist set to 0.0.0.0/0",
  "☐ MongoDB connection string obtained",
  "☐ Vercel account created",
  "☐ Vercel project created and linked to GitHub",
  "☐ Environment variables configured in Vercel",
  "☐ Initial deployment successful",
  "☐ Database setup endpoint called",
  "☐ Data loader endpoint called",
  "☐ Dashboard page loads with data",
  "☐ Admin panel accessible",
  "☐ Comparison page functional",
  "☐ API endpoints responding correctly",
  "☐ Custom domain configured (optional)",
  "☐ Monitoring enabled (optional)"
];

const TROUBLESHOOTING = {
  "Build fails": {
    cause: "Dependency or build issue",
    solutions: [
      "Check Vercel build logs",
      "Verify all dependencies in package.json",
      "Run 'pnpm install' locally",
      "Run 'pnpm build' locally to reproduce"
    ]
  },
  "MONGODB_URI is undefined": {
    cause: "Environment variable not set",
    solutions: [
      "Go to Vercel Project Settings",
      "Add MONGODB_URI environment variable",
      "Redeploy after adding variable"
    ]
  },
  "Database connection error": {
    cause: "MongoDB connection issue",
    solutions: [
      "Verify MongoDB URI is correct",
      "Check IP whitelist in MongoDB Atlas (should be 0.0.0.0/0)",
      "Ensure database user has correct permissions",
      "Check MongoDB Atlas status"
    ]
  },
  "No data showing on dashboard": {
    cause: "Database not initialized",
    solutions: [
      "Call /api/setup endpoint with correct Bearer token",
      "Call /api/setup/load-data endpoint",
      "Check MongoDB collections exist",
      "Verify data was inserted"
    ]
  },
  "Slow API responses": {
    cause: "Database or query performance",
    solutions: [
      "Check MongoDB Atlas Performance Advisor",
      "Review database indexes",
      "Optimize aggregation pipelines",
      "Check function logs in Vercel"
    ]
  }
};

// Console output functions
console.log("\n" + "=".repeat(80));
console.log("🏏 CRICKET ANALYTICS DASHBOARD - DEPLOYMENT INSTRUCTIONS");
console.log("=".repeat(80) + "\n");

// Print deployment steps
DEPLOYMENT_STEPS.forEach(step => {
  console.log(`\n📋 STEP ${step.step}: ${step.title}`);
  console.log("-".repeat(80));
  console.log(`${step.description}\n`);
  
  step.actions.forEach(action => console.log(`   ${action}`));
  
  if (step.commands) {
    console.log("\n   Commands:");
    step.commands.forEach(cmd => console.log(`   $ ${cmd}`));
  }
  
  if (step.notes) {
    console.log("\n   Notes:");
    step.notes.forEach(note => console.log(`   ${note}`));
  }
});

// Print environment variables
console.log("\n" + "=".repeat(80));
console.log("🔐 ENVIRONMENT VARIABLES");
console.log("=".repeat(80) + "\n");

Object.entries(ENVIRONMENT_VARIABLES).forEach(([key, config]) => {
  console.log(`${key}${config.required ? " (REQUIRED)" : " (OPTIONAL)"}`);
  console.log(`  Description: ${config.description}`);
  console.log(`  Example: ${config.example}`);
  if (config.default) console.log(`  Default: ${config.default}`);
  console.log();
});

// Print verification checklist
console.log("\n" + "=".repeat(80));
console.log("✅ VERIFICATION CHECKLIST");
console.log("=".repeat(80) + "\n");

VERIFICATION_CHECKLIST.forEach(item => console.log(`  ${item}`));

// Print quick reference
console.log("\n" + "=".repeat(80));
console.log("⚡ QUICK REFERENCE");
console.log("=".repeat(80) + "\n");

console.log("Local Development:");
console.log("  $ pnpm install");
console.log("  $ pnpm dev");
console.log("  → http://localhost:3000\n");

console.log("GitHub Push:");
console.log("  $ git remote add origin <repo-url>");
console.log("  $ git branch -M main");
console.log("  $ git push -u origin main\n");

console.log("Database Setup (after deployment):");
console.log("  $ curl -X POST https://YOUR_APP_URL/api/setup \\");
console.log("      -H 'Authorization: Bearer cricket-setup-2024'");
console.log("  $ curl -X POST https://YOUR_APP_URL/api/setup/load-data \\");
console.log("      -H 'Authorization: Bearer cricket-setup-2024'\n");

// Print resources
console.log("\n" + "=".repeat(80));
console.log("📚 RESOURCES");
console.log("=".repeat(80) + "\n");

const resources = [
  "Vercel Dashboard: https://vercel.com/dashboard",
  "MongoDB Atlas: https://www.mongodb.com/cloud",
  "Next.js Docs: https://nextjs.org/docs",
  "Vercel Docs: https://vercel.com/docs",
  "GitHub Docs: https://docs.github.com",
  "Project Repo: https://github.com/YOUR_USERNAME/cricket-analytics-dashboard",
  "DEPLOYMENT_GUIDE.md: See file for detailed instructions"
];

resources.forEach(resource => console.log(`  • ${resource}`));

console.log("\n" + "=".repeat(80));
console.log("✨ Your Cricket Analytics Dashboard is ready to deploy!");
console.log("=".repeat(80) + "\n");

console.log("📖 For more details, see:");
console.log("   - DEPLOYMENT_GUIDE.md");
console.log("   - DEPLOYMENT_SUMMARY.md");
console.log("   - README.md\n");

console.log("Need help? Check the Troubleshooting section in DEPLOYMENT_GUIDE.md\n");
