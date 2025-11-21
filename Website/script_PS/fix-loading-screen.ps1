#Requires -Version 5.1
$ErrorActionPreference = 'Stop'
$OutputEncoding = [System.Text.Encoding]::UTF8
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

Write-Host "=== FIX LOADING SCREEN - SERVICE PAGES ===" -ForegroundColor Cyan
Write-Host ""

$servicesDir = "services"
$serviceFiles = Get-ChildItem -Path $servicesDir -Filter "*.html" | Where-Object { 
    $_.Name -notlike "_*" -and 
    $_.Name -notlike ".*" 
}

$fixed = 0
$skipped = 0
$errors = 0

foreach ($file in $serviceFiles) {
    $filePath = $file.FullName
    $fileName = $file.Name
    
    try {
        $content = [System.IO.File]::ReadAllText($filePath, [System.Text.Encoding]::UTF8)
        
        # Check if already has hideLoadingScreen function
        if ($content -match 'function hideLoadingScreen\(\)') {
            Write-Host "  [SKIP] $fileName - already has hideLoadingScreen" -ForegroundColor Yellow
            $skipped++
            continue
        }
        
        # Check if has the component loader script structure
        if ($content -notmatch 'Promise\.all\(components\.map\(loadComponent\)\)') {
            Write-Host "  [SKIP] $fileName - no component loader" -ForegroundColor Yellow
            $skipped++
            continue
        }
        
        # Pattern: Find the closing of Promise.all().then() and add hideLoadingScreen call before it
        $pattern = '(\s+)(if \(typeof initBookingModal === ''function''\) \{\s+initBookingModal\(\);\s+\}\s+)\}\);(\s+// Initialize breadcrumb)'
        
        if ($content -match $pattern) {
            $replacement = '$1$2
                    
                    // Hide loading screen after all components loaded
                    setTimeout(() => {
                        const loadingScreen = document.getElementById(''loadingScreen'');
                        if (loadingScreen) {
                            loadingScreen.classList.add(''hidden'');
                            setTimeout(() => loadingScreen.remove(), 500);
                        }
                    }, 300);
                });
$3'
            $newContent = $content -replace $pattern, $replacement
            
            # Write file with UTF-8 encoding (no BOM)
            $utf8NoBom = New-Object System.Text.UTF8Encoding $false
            [System.IO.File]::WriteAllText($filePath, $newContent, $utf8NoBom)
            
            Write-Host "  [OK] $fileName" -ForegroundColor Green
            $fixed++
        }
        else {
            Write-Host "  [ERROR] $fileName - pattern not matched" -ForegroundColor Red
            $errors++
        }
    }
    catch {
        Write-Host "  [ERROR] $fileName - $($_.Exception.Message)" -ForegroundColor Red
        $errors++
    }
}

Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "SUMMARY" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "Fixed:   $fixed files" -ForegroundColor Green
Write-Host "Skipped: $skipped files" -ForegroundColor Yellow
Write-Host "Errors:  $errors files" -ForegroundColor $(if ($errors -gt 0) { 'Red' } else { 'Gray' })
Write-Host "============================================" -ForegroundColor Cyan
