# Fix literal `n characters in HTML files
# Replace `n with actual newline

$files = @(
    "services.html",
    "blog.html",
    "home.html",
    "faq.html",
    "_html-head-template.html",
    "promotions.html",
    "reviews.html",
    "videos.html"
)

$count = 0

foreach ($fileName in $files) {
    $filePath = Join-Path -Path "." -ChildPath $fileName
    
    if (-not (Test-Path $filePath)) {
        Write-Host "SKIP: $fileName (file not found)" -ForegroundColor Yellow
        continue
    }
    
    # Read file content
    $content = Get-Content $filePath -Raw -Encoding UTF8
    
    # Check if has the issue
    if ($content -notmatch '``n') {
        Write-Host "SKIP: $fileName (no ``n found)" -ForegroundColor DarkGray
        continue
    }
    
    # Fix: Replace literal `n at beginning of file
    $content = $content -replace '^``n', ''
    
    # Fix: Replace `n in link tags with newline
    $content = $content -replace '\.css\)``n\s+<link', ".css>`r`n    <link"
    
    # Save fixed content
    Set-Content -Path $filePath -Value $content -Encoding UTF8 -NoNewline
    
    Write-Host "OK: $fileName" -ForegroundColor Green
    $count++
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "COMPLETE!" -ForegroundColor Green
Write-Host "   Files fixed: $count" -ForegroundColor White
Write-Host "========================================" -ForegroundColor Cyan
