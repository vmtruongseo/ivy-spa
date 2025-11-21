# Update pages that use inline component loader
# Change 'components/global-header.html' to 'components/global-header-center.html'

$pages = @(
    "services.html",
    "facial-care.html",
    "body-care.html",
    "permanent-makeup.html",
    "lash-extensions.html",
    "relaxation.html",
    "services/hydrafacial.html",
    "services/oxy-led.html",
    "services/rf-cang-da.html",
    "services/ipl-sac-to.html",
    "services/laser-pico.html",
    "services/cham-soc-mun.html",
    "services/cham-soc-lao-hoa.html",
    "services/giam-mo.html",
    "services/massage-body.html",
    "services/massage-thai.html",
    "services/massage-mat.html",
    "services/cham-soc-toan-than.html",
    "services/duong-mi.html",
    "services/nhuom-mi.html",
    "services/noi-mi-classic.html",
    "services/noi-mi-3d.html",
    "services/noi-mi-4d.html",
    "services/noi-mi-5d.html",
    "services/noi-mi-volume.html",
    "services/noi-mi-hybrid.html",
    "services/phun-may-6d.html",
    "services/phun-may-nano.html",
    "services/phun-may-ombre.html",
    "services/phun-mi-digital.html",
    "services/phun-moi-collagen.html"
)

$oldPath = "components/global-header.html"
$newPath = "components/global-header-center.html"

$updated = 0
$notFound = 0

Write-Host "`n=== Updating Component Paths ===" -ForegroundColor Cyan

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
            Write-Host "⏭️  $page (already updated or different structure)" -ForegroundColor Yellow
        }
    }
    else {
        Write-Host "❌ $page (not found)" -ForegroundColor Red
        $notFound++
    }
}

Write-Host "`n=== Summary ===" -ForegroundColor Cyan
Write-Host "Updated: $updated" -ForegroundColor Green
Write-Host "Not Found: $notFound" -ForegroundColor Red
Write-Host ""
