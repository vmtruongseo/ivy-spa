@echo off
REM IVY Beauty & Spa - Local Development Server
REM Automatically opens home.html in default browser

echo.
echo ========================================
echo   IVY Beauty ^& Spa - Dev Server
echo ========================================
echo.
echo Starting local development server...
echo URL: http://localhost:8000/home.html
echo.
echo Press Ctrl+C to stop the server
echo ========================================
echo.

cd /d "%~dp0"
npx http-server -p 8000 -c-1 --cors -o home.html

pause
