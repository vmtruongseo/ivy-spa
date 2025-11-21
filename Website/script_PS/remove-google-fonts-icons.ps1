# Remove Google Fonts Material Icons links from HTML
# Use local CSS instead for better reliability

$pages = @(
    "home.html",
    "about.html",
    "contact.html",
    "services.html",
    "services-search.html",
    "locations.html",
    "pricing.html",
    "promotions.html",
    "faq.html",
    "videos.html",
    "relaxation.html",
    "reviews.html"
)

$count = 0
foreach ($page in $pages) {
    $filePath = Join-Path $PSScriptRoot $page
    
    if (Test-Path $filePath) {
        $content = Get-Content -Path $filePath -Raw -Encoding UTF8
        $originalContent = $content
        
        # Remove Material Icons Google Fonts link
        $content = $content -replace '<link\s+href="https://fonts\.googleapis\.com/icon\?family=Material\+Icons"\s+rel="stylesheet">\s*', ''
        
        # Remove Material Symbols link if exists
        $content = $content -replace '<link\s+rel="stylesheet"\s+href="https://fonts\.googleapis\.com/css2\?family=Material\+Symbols\+Outlined[^"]*">\s*', ''
        
        if ($content -ne $originalContent) {
            Set-Content -Path $filePath -Value $content -Encoding UTF8 -NoNewline
            Write-Host "CLEANED: $page" -ForegroundColor Green
            $count++
        } else {
            Write-Host "SKIP: $page (no Google Fonts Material Icons found)" -ForegroundColor Yellow
        }
    } else {
        Write-Host "NOT FOUND: $page" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "Cleaned $count files" -ForegroundColor Cyan
Write-Host "Material Icons now loaded via local CSS only!" -ForegroundColor Cyan
