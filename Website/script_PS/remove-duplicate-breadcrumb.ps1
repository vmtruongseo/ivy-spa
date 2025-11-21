# ============================================
# Remove Duplicate/Hardcoded Breadcrumbs
# ============================================
$OutputEncoding = [System.Text.Encoding]::UTF8
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

Write-Host "`n============================================" -ForegroundColor Cyan
Write-Host "Remove Hardcoded Breadcrumbs" -ForegroundColor Cyan
Write-Host "============================================`n" -ForegroundColor Cyan

# Pattern to match hardcoded breadcrumb (static <nav class="breadcrumb">)
$patterns = @(
    # Pattern 1: Full hardcoded breadcrumb with comment
    '(?s)<!-- Breadcrumb -->\s*<nav class="breadcrumb"[^>]*>.*?</nav>',
    
    # Pattern 2: Breadcrumb without comment
    '(?s)<nav class="breadcrumb"(?![^>]*role="navigation")[^>]*>.*?</nav>',
    
    # Pattern 3: Match specific old style breadcrumb in main tag
    '(?s)<!-- Breadcrumb -->\s*<nav class="breadcrumb"[^>]*>\s*<div class="container[^"]*">\s*<ul class="breadcrumb-list">.*?</ul>\s*</div>\s*</nav>'
)

$allFiles = @()
$allFiles += Get-ChildItem "*.html" -File
$allFiles += Get-ChildItem "services/*.html" -File

$removedCount = 0
$skippedCount = 0

foreach ($file in $allFiles) {
    $content = Get-Content $file.FullName -Raw -Encoding UTF8
    $originalContent = $content
    $removed = $false
    
    # Check if file has both breadcrumbs
    $hasDynamicBreadcrumb = $content -match '<div id="breadcrumb"></div>'
    $hasStaticBreadcrumb = $content -match '<nav class="breadcrumb"(?![^>]*role="navigation")'
    
    if ($hasDynamicBreadcrumb -and $hasStaticBreadcrumb) {
        # Try each pattern
        foreach ($pattern in $patterns) {
            if ($content -match $pattern) {
                $content = $content -replace $pattern, ''
                $removed = $true
            }
        }
        
        # Also remove specific breadcrumb section in <main>
        if ($content -match '(?s)<main[^>]*>\s*<!-- Breadcrumb -->.*?</nav>') {
            $content = $content -replace '(?s)(<main[^>]*>)\s*<!-- Breadcrumb -->.*?</nav>', '$1'
            $removed = $true
        }
        
        if ($removed -and $content -ne $originalContent) {
            # Clean up extra whitespace
            $content = $content -replace '(?m)^\s*\r?\n\s*\r?\n\s*\r?\n', "`r`n`r`n"
            
            # Save file
            $utf8NoBom = New-Object System.Text.UTF8Encoding $false
            [System.IO.File]::WriteAllText($file.FullName, $content, $utf8NoBom)
            
            Write-Host "   [-] $($file.Name) - Removed hardcoded breadcrumb" -ForegroundColor Green
            $removedCount++
        } else {
            Write-Host "   [!] $($file.Name) - Pattern not matched" -ForegroundColor Yellow
            $skippedCount++
        }
    } elseif ($hasStaticBreadcrumb -and -not $hasDynamicBreadcrumb) {
        Write-Host "   [!] $($file.Name) - Has static only (no dynamic div)" -ForegroundColor Red
        $skippedCount++
    } else {
        $skippedCount++
    }
}

Write-Host "`n============================================" -ForegroundColor Cyan
Write-Host "Removed: $removedCount files" -ForegroundColor Green
Write-Host "Skipped: $skippedCount files" -ForegroundColor Gray
Write-Host "============================================`n" -ForegroundColor Cyan
