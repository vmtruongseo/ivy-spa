#Requires -Version 5.1
$ErrorActionPreference = 'Stop'
$OutputEncoding = [System.Text.Encoding]::UTF8
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

Write-Host "=== LOADING SCREEN AUDIT ===" -ForegroundColor Cyan
Write-Host ""

$pages = @(
    "about.html",
    "contact.html",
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

$complete = 0
$incomplete = 0

foreach ($fileName in $pages) {
    $filePath = Join-Path $PSScriptRoot $fileName
    
    if (-not (Test-Path $filePath)) {
        Write-Host "  [!] $fileName - file not found" -ForegroundColor Red
        $incomplete++
        continue
    }
    
    $content = [System.IO.File]::ReadAllText($filePath, [System.Text.Encoding]::UTF8)
    
    # Check if has loading screen element
    $hasLoadingScreen = $content -match 'class="(loading-screen|page-loader)"' -or $content -match 'id="(loadingScreen|pageLoader|loading-screen)"'
    
    # Check if has hide code
    $hasHideCode = $content -match 'loadingScreen\.classList\.add\(' -or 
                   $content -match 'pageLoader\.classList\.add\(' -or
                   $content -match 'loader\.classList\.add\(' -or
                   $content -match 'loading-screen.*\.style\.display' -or
                   $content -match 'loading-screen.*\.style\.opacity' -or
                   $content -match 'loadingScreen\.style\.' -or
                   $content -match 'pageLoader\.style\.'
    
    if (-not $hasLoadingScreen) {
        Write-Host "  [SKIP] $fileName - no loading screen element" -ForegroundColor Yellow
        continue
    }
    
    if ($hasHideCode) {
        Write-Host "  [OK] $fileName - has loading screen hide code" -ForegroundColor Green
        $complete++
    } else {
        Write-Host "  [!] $fileName - MISSING loading screen hide code" -ForegroundColor Red
        $incomplete++
    }
}

Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "Complete: $complete pages" -ForegroundColor Green
Write-Host "Incomplete: $incomplete pages" -ForegroundColor Red
Write-Host "============================================" -ForegroundColor Cyan
