# Update theme.css cache busting parameter on all pages
# Forces browser to reload the updated Material Icons CSS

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

$newVersion = "2025-11-13-local"
$count = 0

foreach ($page in $pages) {
    $filePath = Join-Path $PSScriptRoot $page
    
    if (Test-Path $filePath) {
        $content = Get-Content -Path $filePath -Raw -Encoding UTF8
        
        # Update theme.css version
        if ($content -match 'theme\.css\?v=[^"'']+') {
            $newContent = $content -replace 'theme\.css\?v=[^"'']+', "theme.css?v=$newVersion"
            Set-Content -Path $filePath -Value $newContent -Encoding UTF8 -NoNewline
            Write-Host "UPDATED: $page" -ForegroundColor Green
            $count++
        } else {
            Write-Host "SKIP: $page (no version tag found)" -ForegroundColor Yellow
        }
    }
}

Write-Host ""
Write-Host "Updated $count files with cache-busting v=$newVersion" -ForegroundColor Cyan
Write-Host "Press Ctrl+Shift+R in browser to hard refresh!" -ForegroundColor Cyan
