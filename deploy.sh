#!/bin/bash
# Cricket Analytics Dashboard - Quick Deployment Script
# This script helps push the project to GitHub and deploy to Vercel

set -e

echo "🚀 Cricket Analytics Dashboard - Deployment Script"
echo "=================================================="
echo ""

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if GitHub repository URL is provided
if [ -z "$1" ]; then
    echo -e "${YELLOW}Usage: ./deploy.sh <github-repo-url>${NC}"
    echo ""
    echo "Example: ./deploy.sh https://github.com/yourusername/cricket-analytics-dashboard.git"
    echo ""
    echo "Steps:"
    echo "1. Create a new repository on GitHub"
    echo "2. Copy the repository URL"
    echo "3. Run this script with the repository URL as argument"
    echo ""
    exit 1
fi

GITHUB_REPO=$1

echo -e "${GREEN}Step 1: Configuring Git remote${NC}"
git remote add origin "$GITHUB_REPO" 2>/dev/null || git remote set-url origin "$GITHUB_REPO"
echo -e "${GREEN}✓ Remote configured${NC}"
echo ""

echo -e "${GREEN}Step 2: Pushing to GitHub${NC}"
git branch -M main
git push -u origin main
echo -e "${GREEN}✓ Code pushed to GitHub${NC}"
echo ""

echo -e "${GREEN}Step 3: Deployment Instructions${NC}"
echo ""
echo "Your code is now on GitHub! 🎉"
echo ""
echo "To deploy to Vercel:"
echo "1. Go to https://vercel.com"
echo "2. Sign in with GitHub"
echo "3. Click 'New Project'"
echo "4. Select 'cricket-analytics-dashboard' repository"
echo "5. Configure environment variables:"
echo "   - MONGODB_URI: <your-mongodb-atlas-connection-string>"
echo "6. Click 'Deploy'"
echo ""
echo "For detailed instructions, see DEPLOYMENT_GUIDE.md"
echo ""
echo -e "${GREEN}✓ Deployment script complete${NC}"
