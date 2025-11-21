# Fix i18n.js in all service detail pages
# Adds i18n.js BEFORE global-header.js in the scripts array

$servicePages = Get-ChildItem "services/*.html" -File

$oldPattern = @'
            const scripts = [
                '../assets/js/global-header.js',
'@

$newPattern = @'
            const scripts = [
                '../assets/js/i18n.js',
                '../assets/js/global-header.js',
'@

$fixedCount = 0
$alreadyFixed = 0
$errors = 0

foreach ($page in $servicePages) {
    try {
        $content = Get-Content $page.FullName -Raw -Encoding UTF8
        
        # Check if already has i18n.js
        if ($content -match 'assets/js/i18n\.js') {
            Write-Host "✓ $($page.Name) - Already has i18n.js" -ForegroundColor Green
            $alreadyFixed++
            continue
        }
        
        # Check if it has the pattern to replace
        if ($content -match [regex]::Escape($oldPattern)) {
            $newContent = $content -replace [regex]::Escape($oldPattern), $newPattern
            Set-Content $page.FullName -Value $newContent -Encoding UTF8 -NoNewline
            Write-Host "✅ $($page.Name) - Added i18n.js" -ForegroundColor Cyan
            $fixedCount++
        } else {
            Write-Host "⚠ $($page.Name) - Pattern not found (might use different structure)" -ForegroundColor Yellow
            $errors++
        }
    } catch {
        Write-Host "❌ $($page.Name) - Error: $_" -ForegroundColor Red
        $errors++
    }
}

Write-Host "`n=== SUMMARY ===" -ForegroundColor White
Write-Host "Fixed: $fixedCount files" -ForegroundColor Cyan
Write-Host "Already OK: $alreadyFixed files" -ForegroundColor Green
Write-Host "Errors/Skipped: $errors files" -ForegroundColor Yellow
Write-Host "Total: $($servicePages.Count) files" -ForegroundColor White
