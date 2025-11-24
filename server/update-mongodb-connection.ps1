# MongoDB Connection String Updater
# This script helps you update your MongoDB connection string

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "MongoDB Connection String Setup" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if .env exists
if (-not (Test-Path .env)) {
    Write-Host "Creating .env file..." -ForegroundColor Yellow
    "PORT=5000" | Out-File -FilePath .env -Encoding utf8
}

Write-Host "Current MongoDB URI:" -ForegroundColor Green
Get-Content .env | Select-String "MONGODB_URI"
Write-Host ""

Write-Host "Please provide your MongoDB connection string:" -ForegroundColor Yellow
Write-Host "Examples:" -ForegroundColor Gray
Write-Host "  - MongoDB Atlas: mongodb+srv://username:password@cluster.mongodb.net/clinic-system" -ForegroundColor Gray
Write-Host "  - Local MongoDB: mongodb://localhost:27017/clinic-system" -ForegroundColor Gray
Write-Host ""

$connectionString = Read-Host "Enter your MongoDB connection string"

if ($connectionString) {
    # Read current .env file
    $envContent = Get-Content .env
    
    # Update or add MONGODB_URI
    $updated = $false
    $newContent = @()
    
    foreach ($line in $envContent) {
        if ($line -match "^MONGODB_URI=") {
            $newContent += "MONGODB_URI=$connectionString"
            $updated = $true
        } else {
            $newContent += $line
        }
    }
    
    if (-not $updated) {
        $newContent += "MONGODB_URI=$connectionString"
    }
    
    # Write updated content
    $newContent | Out-File -FilePath .env -Encoding utf8
    
    Write-Host ""
    Write-Host "✅ MongoDB connection string updated successfully!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Updated .env file:" -ForegroundColor Cyan
    Get-Content .env
    Write-Host ""
    Write-Host "You can now start the server with: npm start" -ForegroundColor Yellow
} else {
    Write-Host "No connection string provided. Exiting." -ForegroundColor Red
}

