# Add theme.css to all service pages
$servicesPath = "c:\Khach hang\IVY spa\Website\services"
$updated = 0
$skipped = 0

Write-Host "`n🎨 Adding theme.css to service pages...`n" -ForegroundColor Cyan

Get-ChildItem -Path $servicesPath -Filter "*.html" | ForEach-Object {
    $file = $_.FullName
    $fileName = $_.Name
    
    if ($fileName -like "_*") {
        $skipped++
        return
    }
    
    $content = Get-Content $file -Raw -Encoding UTF8
    
    if ($content -match 'theme\.css') {
        Write-Host "✓ Skipped: $fileName (already has theme.css)" -ForegroundColor DarkGray
        $skipped++
        return
    }
    
    if ($content -match 'ivy-components\.css') {
        $pattern = '(<link rel="stylesheet" href="\.\./assets/css/ivy-components\.css">)'
        $replacement = '$1' + "`r`n" + '    <link rel="stylesheet" href="../assets/css/theme.css?v=2025-11-13-inline">'
        $newContent = $content -replace $pattern, $replacement
        
        if ($newContent -ne $content) {
            Set-Content -Path $file -Value $newContent -Encoding UTF8 -NoNewline
            Write-Host "✅ Updated: $fileName" -ForegroundColor Green
            $updated++
        }
    }
    elseif ($content -match 'ivy-theme-variables\.css') {
        $pattern = '(<link rel="stylesheet" href="\.\./assets/css/ivy-theme-variables\.css">)'
        $replacement = '$1' + "`r`n" + '    <link rel="stylesheet" href="../assets/css/ivy-components.css">' + "`r`n" + '    <link rel="stylesheet" href="../assets/css/theme.css?v=2025-11-13-inline">'
        $newContent = $content -replace $pattern, $replacement
        
        if ($newContent -ne $content) {
            Set-Content -Path $file -Value $newContent -Encoding UTF8 -NoNewline
            Write-Host "✅ Updated: $fileName (added components + theme)" -ForegroundColor Green
            $updated++
        }
    }
    else {
        $skipped++
    }
}

Write-Host "`n════════════════════════════════════" -ForegroundColor Cyan
Write-Host "✅ Updated: $updated files" -ForegroundColor Green
Write-Host "⏭️  Skipped: $skipped files" -ForegroundColor Yellow
Write-Host "════════════════════════════════════`n" -ForegroundColor Cyan
