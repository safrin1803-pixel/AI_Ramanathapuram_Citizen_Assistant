# AI Ramanathapuram Citizen Assistant - Run Script
Write-Host "=====================================================================" -ForegroundColor Cyan
Write-Host "  Starting AI Ramanathapuram Citizen Assistant" -ForegroundColor Yellow
Write-Host "  தமிழ்-முதல் ராமநாதபுரம் குடிமக்கள் உதவியாளர்" -ForegroundColor Green
Write-Host "=====================================================================" -ForegroundColor Cyan

$backendPath = Join-Path $PSScriptRoot "backend"
$frontendPath = Join-Path $PSScriptRoot "frontend"

# Launch Backend in new window
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$backendPath'; python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000"

Start-Sleep -Seconds 2

# Launch Frontend in new window
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$frontendPath'; npm run dev"

Write-Host "`nServers launched successfully!" -ForegroundColor Green
Write-Host "Frontend: http://localhost:5173" -ForegroundColor Yellow
Write-Host "Backend:  http://localhost:8000/docs`n" -ForegroundColor Yellow
