# ============================================
# Fix Vietnamese Diacritics in Breadcrumb Labels
# ============================================
$OutputEncoding = [System.Text.Encoding]::UTF8
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

Write-Host "`n============================================" -ForegroundColor Cyan
Write-Host "Fix Vietnamese Diacritics in Breadcrumb" -ForegroundColor Cyan
Write-Host "============================================`n" -ForegroundColor Cyan

$fixes = @{
    "{ vi: 'Lien He', en: 'Contact' }" = "{ vi: 'Liên Hệ', en: 'Contact' }"
    "{ vi: 'Cau Hoi', en: 'FAQ' }" = "{ vi: 'Câu Hỏi', en: 'FAQ' }"
    "{ vi: 'Bang Gia', en: 'Pricing' }" = "{ vi: 'Bảng Giá', en: 'Pricing' }"
    "{ vi: 'Chi Nhanh', en: 'Locations' }" = "{ vi: 'Chi Nhánh', en: 'Locations' }"
}

$files = @(
    "contact.html",
    "faq.html",
    "pricing.html", 
    "locations.html"
)

$fixedCount = 0

foreach ($file in $files) {
    if (-not (Test-Path $file)) {
        Write-Host "   [!] Not found: $file" -ForegroundColor Yellow
        continue
    }
    
    $content = Get-Content $file -Raw -Encoding UTF8
    $changed = $false
    
    foreach ($old in $fixes.Keys) {
        if ($content -match [regex]::Escape($old)) {
            $content = $content -replace [regex]::Escape($old), $fixes[$old]
            Write-Host "   [+] Fixed: $file - $($fixes[$old])" -ForegroundColor Green
            $changed = $true
        }
    }
    
    if ($changed) {
        $utf8NoBom = New-Object System.Text.UTF8Encoding $false
        [System.IO.File]::WriteAllText((Resolve-Path $file).Path, $content, $utf8NoBom)
        $fixedCount++
    }
}

Write-Host "`n============================================" -ForegroundColor Cyan
Write-Host "Fixed: $fixedCount files" -ForegroundColor Green
Write-Host "============================================`n" -ForegroundColor Cyan
