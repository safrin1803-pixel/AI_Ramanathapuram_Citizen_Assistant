@echo off
echo =====================================================================
echo   AI Ramanathapuram Citizen Assistant - Starting Full Stack App
echo   தமிழ்-முதல் ராமநாதபுரம் குடிமக்கள் உதவியாளர்
echo =====================================================================

REM Start Backend
start "Ramanathapuram Assistant - Backend API" cmd /k "cd /d %~dp0backend && python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000"

REM Wait 2 seconds
timeout /t 2 /nobreak > nul

REM Start Frontend
start "Ramanathapuram Assistant - Frontend UI" cmd /k "cd /d %~dp0frontend && npm run dev"

echo.
echo Both Backend (port 8000) and Frontend (port 5173) are starting!
echo Web App URL: http://localhost:5173
echo API Docs:    http://localhost:8000/docs
echo.
