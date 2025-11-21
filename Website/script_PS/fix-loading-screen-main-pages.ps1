#Requires -Version 5.1
$ErrorActionPreference = 'Stop'
$OutputEncoding = [System.Text.Encoding]::UTF8
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

Write-Host "=== FIX LOADING SCREEN - MAIN PAGES ===" -ForegroundColor Cyan
Write-Host ""

$mainPages = @(
    "faq.html",
    "videos.html",
    "pricing.html",
    "locations.html",
    "services.html",
    "blog.html",
    "blog-detail.html",
    "promotions.html",
    "reviews.html"
)

$fixed = 0
$skipped = 0
$errors = 0

foreach ($fileName in $mainPages) {
    $filePath = $fileName
    
    if (-not (Test-Path $filePath)) {
        Write-Host "  [SKIP] $fileName - file not found" -ForegroundColor Yellow
        $skipped++
        continue
    }
    
    try {
        $content = [System.IO.File]::ReadAllText($filePath, [System.Text.Encoding]::UTF8)
        
        # Check if already has hideLoadingScreen or loading screen hide code
        if ($content -match 'loadingScreen\.classList\.add\(' -or $content -match 'pageLoader\.classList\.add\(') {
            Write-Host "  [SKIP] $fileName - already has loading screen hide code" -ForegroundColor Yellow
            $skipped++
            continue
        }
        
        # Check if has the component loader script structure
        if ($content -notmatch 'Promise\.all\(.*?\)\.then\(') {
            Write-Host "  [SKIP] $fileName - no Promise.all component loader" -ForegroundColor Yellow
            $skipped++
            continue
        }
        
        # Pattern: Find the closing of Promise.all().then() and add hideLoadingScreen call
        # Looking for patterns like: }).then(() => { ... initBreadcrumb(); ... });
        $pattern = '(\s+)(if \(typeof initBookingModal === ''function''\) \{\s+initBookingModal\(\);\s+\}\s+)\}\);(\s+)(//|async function|const|<)'
        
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
$3$4'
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
