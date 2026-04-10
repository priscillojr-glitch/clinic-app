@echo off
REM Clinic App - Setup Script for Windows
REM This script automates the installation and setup of all services

setlocal enabledelayedexpansion
color 0A

echo ==========================================
echo Clinic Management System - Setup Script
echo ==========================================
echo.

REM Check Node.js
node --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js is not installed. Please install Node.js v16 or higher.
    exit /b 1
)
for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
echo [OK] %NODE_VERSION% found

REM Check npm
npm --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] npm is not installed.
    exit /b 1
)
for /f "tokens=*" %%i in ('npm --version') do set NPM_VERSION=%%i
echo [OK] npm %NPM_VERSION% found

echo.
echo Installing dependencies for all services...
echo.

REM Auth Service
echo [1/6] Auth Service...
cd services\auth-service
call npm install --legacy-peer-deps
if errorlevel 1 goto error
cd ..\..\
echo [OK] Auth Service dependencies installed

REM Patient Service
echo [2/6] Patient Service...
cd services\patient-service
call npm install --legacy-peer-deps
if errorlevel 1 goto error
cd ..\..\
echo [OK] Patient Service dependencies installed

REM Appointment Service
echo [3/6] Appointment Service...
cd services\appointment-service
call npm install --legacy-peer-deps
if errorlevel 1 goto error
cd ..\..\
echo [OK] Appointment Service dependencies installed

REM Billing Service
echo [4/6] Billing Service...
cd services\billing-service
call npm install --legacy-peer-deps
if errorlevel 1 goto error
cd ..\..\
echo [OK] Billing Service dependencies installed

REM Web BFF
echo [5/6] Web BFF...
cd bff\web
call npm install --legacy-peer-deps
if errorlevel 1 goto error
cd ..\..\
echo [OK] Web BFF dependencies installed

REM Frontend
echo [6/6] Frontend...
cd frontend
call npm install --legacy-peer-deps
if errorlevel 1 goto error
cd ..
echo [OK] Frontend dependencies installed

echo.
echo ==========================================
echo Setup Complete!
echo ==========================================
echo.
echo Next steps:
echo.
echo 1. Ensure MongoDB is running
echo.
echo 2. Start services in separate terminals:
echo.
echo    Terminal 1 - Auth Service:
echo    cd services\auth-service ^&^& npm run dev
echo.
echo    Terminal 2 - Patient Service:
echo    cd services\patient-service ^&^& npm run dev
echo.
echo    Terminal 3 - Appointment Service:
echo    cd services\appointment-service ^&^& npm run dev
echo.
echo    Terminal 4 - Billing Service:
echo    cd services\billing-service ^&^& npm run dev
echo.
echo    Terminal 5 - Web BFF:
echo    cd bff\web ^&^& npm run dev
echo.
echo    Terminal 6 - Frontend:
echo    cd frontend ^&^& npm start
echo.
echo 3. Open http://localhost:3000 in your browser
echo.
echo For Docker deployment:
echo    docker-compose up --build
echo.
pause
exit /b 0

:error
echo.
echo [ERROR] Installation failed!
pause
exit /b 1
