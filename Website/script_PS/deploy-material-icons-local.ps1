# Deploy Material Icons Local Font to All Pages
# Replaces <!-- Material Icons --> comment with actual CSS link

$ErrorActionPreference = "Stop"
$baseDir = "C:\Khach hang\IVY spa\Website"

# Target patterns - main pages and service pages
$patterns = @(
    "*.html",
    "services\*.html",
    "categories\*.html",
    "blog\*.html"
)

# CSS link to insert
$materialIconsLink = '    <link rel="stylesheet" href="assets/css/material-icons-local.css?v=2025-11-13">'

# Counter
$updatedCount = 0
$skippedCount = 0
$notFoundCount = 0

Write-Host "`nDEPLOY MATERIAL ICONS LOCAL FONT" -ForegroundColor Cyan
Write-Host "===============================================" -ForegroundColor Gray

foreach ($pattern in $patterns) {
    $files = Get-ChildItem -Path $baseDir -Filter $pattern -File -ErrorAction SilentlyContinue
    
    foreach ($file in $files) {
        $content = Get-Content $file.FullName -Raw -Encoding UTF8
        
        # Skip if already has material-icons-local.css
        if ($content -match 'material-icons-local\.css') {
            Write-Host "SKIP: $($file.Name) - already has local font" -ForegroundColor Gray
            $skippedCount++
            continue
        }
        
        # Check if has Material Icons comment
        if ($content -match '<!--\s*Material Icons\s*-->') {
            # Replace comment with CSS link
            $newContent = $content -replace '<!--\s*Material Icons\s*-->', $materialIconsLink
            
            # Save file
            Set-Content -Path $file.FullName -Value $newContent -Encoding UTF8 -NoNewline
            
            Write-Host "UPDATED: $($file.Name)" -ForegroundColor Green
            $updatedCount++
        }
        # Check if has Google Fonts Material Icons CDN
        elseif ($content -match 'fonts\.googleapis\.com.*Material\+Icons') {
            # Replace CDN with local CSS
            $newContent = $content -replace '<link\s+href="https://fonts\.googleapis\.com/icon\?family=Material\+Icons"\s+rel="stylesheet">', $materialIconsLink
            
            # Save file
            Set-Content -Path $file.FullName -Value $newContent -Encoding UTF8 -NoNewline
            
            Write-Host "REPLACED CDN: $($file.Name)" -ForegroundColor Green
            $updatedCount++
        }
        else {
            Write-Host "NOT FOUND: $($file.Name) - no Material Icons comment or CDN" -ForegroundColor Yellow
            $notFoundCount++
        }
    }
}

# Summary
Write-Host "`n===============================================" -ForegroundColor Gray
Write-Host "DEPLOYMENT SUMMARY" -ForegroundColor Cyan
Write-Host "===============================================" -ForegroundColor Gray
Write-Host "Updated: $updatedCount files" -ForegroundColor Green
Write-Host "Skipped: $skippedCount files (already has local font)" -ForegroundColor Gray
Write-Host "Not Found: $notFoundCount files (no Material Icons reference)" -ForegroundColor Yellow
Write-Host "`nLocal font file: assets/fonts/material-icons/material-icons.woff2" -ForegroundColor White
Write-Host "CSS file: assets/css/material-icons-local.css" -ForegroundColor White
Write-Host "`nRefresh browser to see changes!" -ForegroundColor Magenta
