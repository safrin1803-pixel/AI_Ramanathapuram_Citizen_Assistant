@echo off
title AI Ramanathapuram Citizen Assistant Launcher
echo ======================================================================
echo   AI Ramanathapuram Citizen Assistant - Development Servers
echo ======================================================================
echo.

echo [1/2] Starting Backend API (FastAPI on port 8000)...
start "Backend API - Ramanathapuram Citizen" cmd /k "cd /d %~dp0backend && python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload"

echo [2/2] Starting Frontend UI (React + Vite on port 5173)...
start "Frontend UI - Ramanathapuram Citizen" cmd /k "cd /d %~dp0frontend && npm run dev -- --host 0.0.0.0 --port 5173"

echo.
echo ======================================================================
echo   Both servers are launching in dedicated terminal windows!
echo   - Frontend Web App:  http://localhost:5173
echo   - Backend Swagger:   http://localhost:8000/docs
echo ======================================================================
echo.
pause
