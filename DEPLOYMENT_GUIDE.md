# Deployment Guide - Cricket Analytics Dashboard

## Overview

This guide provides instructions for deploying the Cricket Analytics Dashboard to production using Vercel.

## Deployment Options

### Option 1: Vercel (Recommended) ✅
**Pros:**
- Free tier with generous limits
- Automatic deployments on git push
- Serverless architecture
- Built-in analytics and monitoring
- Zero-config setup for Next.js
- Custom domains support

**Cons:**
- Requires GitHub account

### Option 2: Self-Hosted (AWS, DigitalOcean, Railway, Render)
**Pros:**
- Full control
- No vendor lock-in
- Can use traditional hosting

**Cons:**
- More configuration required
- Manual deployment process

## Prerequisites

1. **GitHub Account** - To host your code repository
2. **Vercel Account** - To deploy the application
3. **MongoDB Atlas Account** - For cloud database (or existing MongoDB server)
4. **Node.js 18+** - Already installed

## Step-by-Step Deployment with Vercel

### Step 1: Create GitHub Repository

#### Option A: Using GitHub Web Interface
1. Go to [github.com/new](https://github.com/new)
2. Repository name: `cricket-analytics-dashboard`
3. Description: `Cricket Performance Analytics System with IPL 2017 Dataset`
4. Choose: Public or Private
5. Click "Create repository"
6. Note the repository URL

#### Option B: Using Git Command Line

```bash
# Add GitHub remote
git remote add origin https://github.com/YOUR_USERNAME/cricket-analytics-dashboard.git

# Push to GitHub
git branch -M main
git push -u origin main
```

### Step 2: Set Up MongoDB Atlas (Cloud Database)

1. Go to [mongodb.com/cloud](https://www.mongodb.com/cloud)
2. Sign up or log in to MongoDB Atlas
3. Create a new cluster (free tier available)
4. Create a database named `cricket-analytics`
5. Create a database user with username and password
6. Get the connection string:
   ```
   mongodb+srv://username:password@cluster.mongodb.net/cricket-analytics?retryWrites=true&w=majority
   ```
7. Replace with your actual username and password

### Step 3: Deploy with Vercel

#### Method A: Using Vercel Dashboard

1. Go to [vercel.com](https://vercel.com)
2. Sign in with GitHub account
3. Click "New Project"
4. Select your cricket-analytics-dashboard repository
5. Configure project:
   - Framework: Next.js ✓ (auto-detected)
   - Root Directory: ./
   - Build Command: `pnpm build`
   - Output Directory: `.next`
6. Add Environment Variables:
   - Name: `MONGODB_URI`
   - Value: Your MongoDB Atlas connection string
7. Click "Deploy"
8. Wait for deployment to complete (~5 minutes)
9. Get your deployment URL

#### Method B: Using Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Navigate to project directory
cd cricket-analytics-dashboard

# Deploy
vercel

# Follow the prompts to:
# - Select team/account
# - Link to existing project or create new
# - Set production environment variables
```

### Step 4: Configure Environment Variables

In Vercel Dashboard:

1. Go to Project Settings → Environment Variables
2. Add the following variables:

```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/cricket-analytics?retryWrites=true&w=majority
```

**Note:** Use MongoDB Atlas connection string with your credentials

### Step 5: Initialize Production Database

After deployment, load the IPL 2017 data:

```bash
# Option 1: Use Vercel CLI to run commands
vercel env pull
node scripts/load-ipl2017.js

# Option 2: Trigger via API
# Make a POST request to your deployed API endpoint
curl -X POST https://your-app.vercel.app/api/setup \
  -H "Content-Type: application/json"
```

Or manually:
1. Connect to your MongoDB Atlas cluster
2. Create the `cricket-analytics` database
3. Run the setup and data loading scripts locally with production MongoDB URI

### Step 6: Test Deployment

Verify your deployed application:

```bash
# Test main page
curl https://your-app.vercel.app/

# Test API endpoints
curl https://your-app.vercel.app/api/players
curl https://your-app.vercel.app/api/analytics?type=all
curl https://your-app.vercel.app/api/matches
```

### Step 7: Custom Domain (Optional)

1. In Vercel Dashboard, go to Project Settings → Domains
2. Add your custom domain
3. Follow DNS configuration instructions from your domain provider
4. DNS changes typically take 5-48 hours to propagate

## Environment Variables Reference

```env
# Production MongoDB URI (from MongoDB Atlas)
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/cricket-analytics?retryWrites=true&w=majority
```

## Monitoring and Logs

### Vercel Dashboard
- Real-time deployment logs
- Function performance metrics
- Edge functions analytics
- Usage statistics

### Access Logs
```bash
# View deployment logs
vercel logs --follow

# View specific function logs
vercel logs cricket-analytics-dashboard
```

## Troubleshooting

### "MONGODB_URI is not defined"
- Ensure environment variable is set in Vercel Dashboard
- Redeploy after adding the variable

### "Connection refused" error
- Verify MongoDB connection string is correct
- Check IP whitelist in MongoDB Atlas (should allow all IPs: 0.0.0.0/0)
- Ensure database user has correct permissions

### Build fails
- Check build logs in Vercel Dashboard
- Verify all dependencies are in package.json
- Run `pnpm install` locally and verify build works

### Slow API responses
- Check MongoDB query performance
- Use MongoDB Atlas Performance Advisor
- Consider database indexing improvements

## Deployment Checklist

- [ ] GitHub repository created and code pushed
- [ ] MongoDB Atlas cluster set up
- [ ] MongoDB connection string obtained
- [ ] Vercel project created
- [ ] Environment variables configured
- [ ] Initial deployment successful
- [ ] Database initialized with IPL 2017 data
- [ ] API endpoints tested
- [ ] Dashboard page loads correctly
- [ ] Custom domain configured (optional)
- [ ] Monitoring alerts set up

## Production Best Practices

### Security
1. Use strong MongoDB credentials
2. Enable IP whitelist in MongoDB Atlas
3. Use HTTPS only (Vercel default)
4. Set secure CORS headers
5. Validate all API inputs

### Performance
1. Enable compression in Next.js
2. Use ISR (Incremental Static Regeneration) where applicable
3. Optimize images
4. Cache API responses
5. Monitor function execution time

### Reliability
1. Set up error tracking (Sentry, etc.)
2. Enable uptime monitoring
3. Set up alerting for failures
4. Regular database backups
5. Implement rate limiting on APIs

## Scaling Considerations

As your application grows:

1. **Database**: MongoDB Atlas Auto-scaling
2. **CDN**: Vercel Edge Network (automatic)
3. **Functions**: Serverless scaling (automatic)
4. **Storage**: Consider S3 for media files
5. **Analytics**: Implement analytics dashboards

## Additional Resources

- [Vercel Documentation](https://vercel.com/docs)
- [Next.js Deployment Guide](https://nextjs.org/docs/deployment)
- [MongoDB Atlas Documentation](https://docs.atlas.mongodb.com/)
- [Vercel Pricing](https://vercel.com/pricing)
- [MongoDB Atlas Pricing](https://www.mongodb.com/pricing)

## Support

For issues:
1. Check Vercel Dashboard logs
2. Review MongoDB Atlas error logs
3. Check [Vercel Status Page](https://www.vercel-status.com/)
4. Visit [Vercel Community](https://github.com/vercel/next.js/discussions)

---

**Last Updated**: January 2026
**Application**: Cricket Analytics Dashboard
**Framework**: Next.js 16 + TypeScript
**Database**: MongoDB
**Hosting**: Vercel (Serverless)
