# Fix Service Detail Pages - Breadcrumb URLs
# Add "services/" prefix to category links

$servicesFolder = "C:\Khach hang\IVY spa\Website\services"
$categoryPages = @(
    "facial.html", "medical-treatment.html", "advanced-treatment.html", 
    "anti-aging.html", "head-spa.html", "body-treatment.html", 
    "massage.html", "pmu.html", "lashes.html", "packages.html", 
    "waxing.html", "laser-hair-removal.html", "medical-aesthetic.html", 
    "permanent-makeup.html", "facial-care.html", "skin-treatment.html", "body-care.html"
)

Write-Host "Fixing breadcrumb URLs in service detail pages..." -ForegroundColor Cyan

$serviceFiles = Get-ChildItem -Path $servicesFolder -Filter "*.html" | Where-Object {
    $_.Name -ne ".html" -and 
    $_.Name -notlike "_*" -and
    $categoryPages -notcontains $_.Name
}

Write-Host "Found $($serviceFiles.Count) files`n" -ForegroundColor Yellow

$fixed = 0

foreach ($file in $serviceFiles) {
    $content = Get-Content -Path $file.FullName -Raw -Encoding UTF8
    
    # Fix breadcrumb link pattern
    $updated = $content -replace '(<a href=")([a-z-]+\.html)(" class="breadcrumb-link">)', '$1services/$2$3'
    
    if ($updated -ne $content) {
        Set-Content -Path $file.FullName -Value $updated -Encoding UTF8 -NoNewline
        Write-Host "✓ Fixed: $($file.Name)" -ForegroundColor Green
        $fixed++
    }
}

Write-Host "`nFixed $fixed files" -ForegroundColor Green

# Fix detail-hero.html
Write-Host "`nFixing detail-hero.html..." -ForegroundColor Cyan
$heroFile = "C:\Khach hang\IVY spa\Website\components\services\detail-hero.html"

if (Test-Path $heroFile) {
    $heroContent = Get-Content -Path $heroFile -Raw -Encoding UTF8
    $updated = $heroContent -replace '(<a href=")\$\{categorySlug\}(\.html">)', '$1services/${categorySlug}$2'
    
    if ($updated -ne $heroContent) {
        Set-Content -Path $heroFile -Value $updated -Encoding UTF8 -NoNewline
        Write-Host "✓ Fixed detail-hero.html" -ForegroundColor Green
    } else {
        Write-Host "- No change needed" -ForegroundColor Gray
    }
}

Write-Host "`n✓ Done!" -ForegroundColor Green
