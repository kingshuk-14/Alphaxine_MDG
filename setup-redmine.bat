@echo off
REM Quick Redmine Setup Script for Windows
REM Requires: Docker Desktop installed and running

echo.
echo ============================================
echo   Redmine Setup for BOM Upload Storage
echo ============================================
echo.

REM Check if Docker is running
docker ps >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Docker is not running
    echo Please start Docker Desktop and try again
    pause
    exit /b 1
)

echo [1/5] Starting Redmine and MySQL containers...
docker-compose up -d

if %errorlevel% neq 0 (
    echo ERROR: Failed to start containers
    echo Make sure docker-compose.yml exists in current directory
    pause
    exit /b 1
)

echo.
echo [2/5] Waiting for Redmine to initialize (30 seconds)...
timeout /t 30 /nobreak

echo.
echo [3/5] Checking Redmine health...
:health_check
docker exec alphaxine-redmine wget -q -O- http://localhost:3000 >nul 2>&1
if %errorlevel% neq 0 (
    echo   Still initializing... waiting 10 more seconds
    timeout /t 10 /nobreak
    goto health_check
)

echo   ✓ Redmine is ready!
echo.
echo [4/5] Redmine Access Information:
echo ============================================
echo   URL:      http://localhost:3000
echo   Username: admin
echo   Password: admin
echo ============================================
echo.
echo [5/5] Next Steps:
echo ============================================
echo   1. Open browser: http://localhost:3000
echo   2. Login with admin/admin
echo   3. Go to "My account" → "API access key" → Copy key
echo   4. Edit backend/src/main/resources/application.yml
echo   5. Replace 'your-redmine-api-key-here' with copied key
echo   6. Go to Administration → Projects
echo   7. Create new project:
echo      - Name: BOM Uploads
echo      - Identifier: bom-uploads
echo   8. Restart backend: mvn spring-boot:run
echo.
echo   For more help, see: REDMINE_SETUP.md
echo ============================================
echo.
echo Setup complete! Docker containers are running.
echo.
pause
