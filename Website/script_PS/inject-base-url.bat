@echo off
REM Inject Base URL Auto-Detection Script to All HTML Files
REM Simple batch script for Windows

echo.
echo ========================================
echo   Base URL Auto-Injection
echo ========================================
echo.

cd /d "%~dp0"

set COUNT=0
set SKIP=0

for %%f in (*.html) do (
    REM Skip certain files
    echo %%f | findstr /i "demo design-system header-comparison ui-component" >nul
    if errorlevel 1 (
        REM Check if already has base-url-auto.js
        findstr /i "base-url-auto.js" "%%f" >nul
        if errorlevel 1 (
            echo Processing: %%f
            
            REM Create temp file with injection
            (
                echo ^<!DOCTYPE html^>
                echo ^<html lang="vi" data-theme="light"^>
                echo ^<head^>
                echo     ^<meta charset="UTF-8"^>
                echo     ^<meta name="viewport" content="width=device-width, initial-scale=1.0"^>
                echo.
                echo     ^<!-- Auto Base URL Detection --^>
                echo     ^<script src="assets/js/base-url-auto.js"^>^</script^>
            ) > "%%f.tmp"
            
            REM Copy rest of file after <head>
            more +7 "%%f" >> "%%f.tmp"
            
            REM Replace original
            move /y "%%f.tmp" "%%f" >nul
            
            set /a COUNT+=1
        ) else (
            echo Skipping: %%f [Already has script]
            set /a SKIP+=1
        )
    )
)

echo.
echo ========================================
echo Injected: %COUNT% files
echo Skipped: %SKIP% files
echo ========================================
echo.

pause
