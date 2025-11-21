# Add theme.css to all HTML pages
# This ensures Material Icons CSS is loaded everywhere

$pages = @(
    "contact.html",
    "services.html",
    "services-search.html",
    "locations.html",
    "pricing.html",
    "promotions.html",
    "faq.html",
    "videos.html",
    "relaxation.html"
)

$count = 0
foreach ($page in $pages) {
    $filePath = Join-Path $PSScriptRoot $page
    
    if (Test-Path $filePath) {
        $content = Get-Content -Path $filePath -Raw -Encoding UTF8
        
        # Skip if already has theme.css
        if ($content -match 'theme\.css') {
            Write-Host "SKIP: $page (already has theme.css)" -ForegroundColor Yellow
            continue
        }
        
        # Pattern 1: Standard format
        $pattern1 = '(<link rel="stylesheet" href="assets/css/ivy-components\.css">)(\s*)(<link rel="stylesheet" href="assets/css/layout-fix\.css">)'
        if ($content -match $pattern1) {
            $themeLine = '<link rel="stylesheet" href="assets/css/theme.css?v=2025-11-13">'
            $newContent = $content -replace $pattern1, "`$1`n    $themeLine`n    `$3"
            Set-Content -Path $filePath -Value $newContent -Encoding UTF8 -NoNewline
            Write-Host "UPDATED: $page (Pattern 1)" -ForegroundColor Green
            $count++
            continue
        }
        
        # Pattern 2: With mobile-optimization.css
        $pattern2 = '(<link rel="stylesheet" href="assets/css/ivy-components\.css">)(\s*)(<link rel="stylesheet" href="assets/css/layout-fix\.css">)(\s*)(<link rel="stylesheet" href="assets/css/mobile-optimization\.css">)'
        if ($content -match $pattern2) {
            $themeLine = '<link rel="stylesheet" href="assets/css/theme.css?v=2025-11-13">'
            $newContent = $content -replace $pattern2, "`$1`n  $themeLine`n  `$3`n  `$5"
            Set-Content -Path $filePath -Value $newContent -Encoding UTF8 -NoNewline
            Write-Host "UPDATED: $page (Pattern 2)" -ForegroundColor Green
            $count++
            continue
        }
        
        Write-Host "NO PATTERN MATCHED: $page" -ForegroundColor Red
    } else {
        Write-Host "NOT FOUND: $page" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "Updated $count files with theme.css" -ForegroundColor Cyan
Write-Host "Material Icons should now work on all pages!" -ForegroundColor Cyan
