# ============================================
# Remove script-manager from Service Pages
# ============================================
$OutputEncoding = [System.Text.Encoding]::UTF8
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

Write-Host "`n============================================" -ForegroundColor Cyan
Write-Host "Remove script-manager.js References" -ForegroundColor Cyan
Write-Host "============================================`n" -ForegroundColor Cyan

# Find all HTML files in services folder
$serviceFiles = Get-ChildItem -Path "services" -Filter "*.html" -Recurse

$removedCount = 0
$skippedCount = 0

foreach ($file in $serviceFiles) {
    $content = Get-Content $file.FullName -Raw -Encoding UTF8
    
    # Check if file has script-manager
    if ($content -match '<script type="module" src="[^"]*script-manager\.js"></script>') {
        # Remove script-manager line
        $originalContent = $content
        $content = $content -replace '\s*<script type="module" src="[^"]*script-manager\.js"></script>\s*', "`r`n"
        
        if ($content -ne $originalContent) {
            # Save file
            $utf8NoBom = New-Object System.Text.UTF8Encoding $false
            [System.IO.File]::WriteAllText($file.FullName, $content, $utf8NoBom)
            
            Write-Host "   [-] Removed from: $($file.Name)" -ForegroundColor Green
            $removedCount++
        } else {
            Write-Host "   [!] Pattern not matched: $($file.Name)" -ForegroundColor Yellow
            $skippedCount++
        }
    } else {
        $skippedCount++
    }
}

Write-Host "`n============================================" -ForegroundColor Cyan
Write-Host "Removed: $removedCount files" -ForegroundColor Green
Write-Host "Skipped: $skippedCount files" -ForegroundColor Gray
Write-Host "============================================`n" -ForegroundColor Cyan
