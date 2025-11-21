# Apply Sticky Center Header to All Content Pages
# Excludes home.html

$pages = @(
    # Main pages
    "contact.html",
    "about.html",
    "pricing.html",
    "reviews.html",
    "faq.html",
    "promotions.html",
    "blog.html",
    "blog-detail.html",
    
    # Category pages
    "facial-care.html",
    "body-care.html",
    "permanent-makeup.html",
    "lash-extensions.html",
    "relaxation.html"
)

$oldPath = "components/global-header.html"
$newPath = "components/global-header-center.html"

$updated = 0

Write-Host "`n=== Applying Sticky Center Header ===" -ForegroundColor Cyan

foreach ($page in $pages) {
    $fullPath = "c:\Khach hang\IVY spa\Website\$page"
    
    if (Test-Path $fullPath) {
        $content = Get-Content $fullPath -Raw -Encoding UTF8
        
        if ($content -match [regex]::Escape($oldPath)) {
            $content = $content -replace [regex]::Escape($oldPath), $newPath
            Set-Content $fullPath $content -Encoding UTF8 -NoNewline
            Write-Host "✅ $page" -ForegroundColor Green
            $updated++
        }
        else {
            Write-Host "⏭️  $page (already updated)" -ForegroundColor Yellow
        }
    }
    else {
        Write-Host "❌ $page (not found)" -ForegroundColor Red
    }
}

Write-Host "`nUpdated: $updated files" -ForegroundColor Cyan
Write-Host ""
