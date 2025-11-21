# PowerShell script to add layout-fix.css to all HTML files
# Run from Website directory

$files = Get-ChildItem -Path . -Filter "*.html" -File | Where-Object { 
    $_.Name -notmatch "^(header-comparison|demo|design|ui-component|color-font)" 
}

$count = 0
$skipped = 0

foreach ($file in $files) {
    $content = Get-Content $file.FullName -Raw -Encoding UTF8
    
    # Check if already has layout-fix.css
    if ($content -match "layout-fix\.css") {
        Write-Host "SKIP: $($file.Name) (already has layout-fix.css)" -ForegroundColor Yellow
        $skipped++
        continue
    }
    
    # Check if has ivy-components.css
    if ($content -match '<link rel="stylesheet" href="assets/css/ivy-components\.css">') {
        # Add layout-fix.css after ivy-components.css
        $newContent = $content -replace `
            '(<link rel="stylesheet" href="assets/css/ivy-components\.css">)', `
            '$1`n    <link rel="stylesheet" href="assets/css/layout-fix.css">'
        
        # Save file
        Set-Content -Path $file.FullName -Value $newContent -Encoding UTF8 -NoNewline
        Write-Host "OK: $($file.Name)" -ForegroundColor Green
        $count++
    }
    else {
        Write-Host "SKIP: $($file.Name) (no ivy-components.css found)" -ForegroundColor DarkGray
        $skipped++
    }
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "COMPLETE!" -ForegroundColor Green
Write-Host "   Files updated: $count" -ForegroundColor White
Write-Host "   Files skipped: $skipped" -ForegroundColor White
Write-Host "========================================" -ForegroundColor Cyan
