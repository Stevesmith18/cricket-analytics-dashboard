# Cricket Analytics Dashboard - Quick Deployment Script (PowerShell)
# This script helps push the project to GitHub and deploy to Vercel

param(
    [Parameter(Mandatory=$false)]
    [string]$GitHubRepo
)

Write-Host "🚀 Cricket Analytics Dashboard - Deployment Script" -ForegroundColor Green
Write-Host "==================================================" -ForegroundColor Green
Write-Host ""

if ([string]::IsNullOrEmpty($GitHubRepo)) {
    Write-Host "Usage: .\deploy.ps1 -GitHubRepo <github-repo-url>" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Example:" -ForegroundColor Yellow
    Write-Host ".\deploy.ps1 -GitHubRepo https://github.com/yourusername/cricket-analytics-dashboard.git"
    Write-Host ""
    Write-Host "Steps:" -ForegroundColor Yellow
    Write-Host "1. Create a new repository on GitHub"
    Write-Host "2. Copy the repository URL"
    Write-Host "3. Run this script with the repository URL"
    Write-Host ""
    exit 1
}

try {
    Write-Host "Step 1: Configuring Git remote" -ForegroundColor Green
    & git remote add origin $GitHubRepo 2>$null
    if ($LASTEXITCODE -ne 0) {
        & git remote set-url origin $GitHubRepo
    }
    Write-Host "✓ Remote configured" -ForegroundColor Green
    Write-Host ""

    Write-Host "Step 2: Pushing to GitHub" -ForegroundColor Green
    & git branch -M main
    & git push -u origin main
    Write-Host "✓ Code pushed to GitHub" -ForegroundColor Green
    Write-Host ""

    Write-Host "Step 3: Deployment Instructions" -ForegroundColor Green
    Write-Host ""
    Write-Host "Your code is now on GitHub! 🎉" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "To deploy to Vercel:" -ForegroundColor Cyan
    Write-Host "1. Go to https://vercel.com" -ForegroundColor White
    Write-Host "2. Sign in with GitHub" -ForegroundColor White
    Write-Host "3. Click 'New Project'" -ForegroundColor White
    Write-Host "4. Select 'cricket-analytics-dashboard' repository" -ForegroundColor White
    Write-Host "5. Configure environment variables:" -ForegroundColor White
    Write-Host "   - MONGODB_URI: <your-mongodb-atlas-connection-string>" -ForegroundColor White
    Write-Host "6. Click 'Deploy'" -ForegroundColor White
    Write-Host ""
    Write-Host "For detailed instructions, see DEPLOYMENT_GUIDE.md" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "✓ Deployment script complete" -ForegroundColor Green
}
catch {
    Write-Host "Error: $_" -ForegroundColor Red
    exit 1
}
