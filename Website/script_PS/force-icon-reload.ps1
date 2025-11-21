# Update ALL pages to use inline Material Icons CSS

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

$newVersion = "2025-11-13-inline"
$count = 0

foreach ($page in $pages) {
    $filePath = Join-Path $PSScriptRoot $page
    
    if (Test-Path $filePath) {
        $content = Get-Content -Path $filePath -Raw -Encoding UTF8
        
        # Update theme.css version
        if ($content -match 'theme\.css\?v=') {
            $newContent = $content -replace 'theme\.css\?v=[^"''>\s]+', "theme.css?v=$newVersion"
            
            if ($newContent -ne $content) {
                Set-Content -Path $filePath -Value $newContent -Encoding UTF8 -NoNewline
                Write-Host "UPDATED: $page" -ForegroundColor Green
                $count++
            } else {
                Write-Host "SKIP: $page (already v=$newVersion)" -ForegroundColor Yellow
            }
        } else {
            Write-Host "NO VERSION: $page" -ForegroundColor Red
        }
    } else {
        Write-Host "NOT FOUND: $page" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "Updated $count files to v=$newVersion" -ForegroundColor Cyan
Write-Host ""
Write-Host "IMPORTANT:" -ForegroundColor Yellow
Write-Host "Open browser and press Ctrl+Shift+R to hard refresh!" -ForegroundColor Yellow
Write-Host "Or clear browser cache completely." -ForegroundColor Yellow
