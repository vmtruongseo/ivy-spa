# Update Coming Soon Pages
$ErrorActionPreference = "Stop"

Write-Host "IVY SPA - Coming Soon Pages Update Tool" -ForegroundColor Cyan
Write-Host ""

# Read template
$templatePath = "_service-detail-template-dynamic.html"
$template = Get-Content $templatePath -Raw -Encoding UTF8

# Read services.json
$servicesJsonPath = "assets\data\services.json"
$servicesData = Get-Content $servicesJsonPath -Raw -Encoding UTF8 | ConvertFrom-Json

# Service IDs to update
$comingSoonServices = @(
    "tam-trang",
    "giam-mo",
    "laser-pico",
    "ipl-sac-to",
    "oxy-led",
    "massage-mat",
    "massage-body",
    "phun-may-6d",
    "phun-may-nano",
    "phun-mi-digital",
    "phun-moi-collagen",
    "xoa-xam-cu",
    "nhuom-mi",
    "duong-mi",
    "triet-long"
)

Write-Host "Services to update: $($comingSoonServices.Count)" -ForegroundColor Yellow
Write-Host ""

$updatedCount = 0
$skippedCount = 0

foreach ($serviceId in $comingSoonServices) {
    $service = $servicesData.services | Where-Object { $_.id -eq $serviceId }
    
    if (-not $service) {
        Write-Host "Skipping $serviceId - not found in services.json" -ForegroundColor Yellow
        $skippedCount++
        continue
    }
    
    $category = $servicesData.categories | Where-Object { $_.id -eq $service.categoryId }
    
    $serviceNameVi = $service.name.vi
    $categoryId = $service.categoryId
    $categoryNameVi = if ($category) { $category.name.vi } else { "Dich Vu" }
    
    $content = $template
    $content = $content -replace '\{SERVICE_ID\}', $serviceId
    $content = $content -replace '\{SERVICE_NAME_VI\}', $serviceNameVi
    $content = $content -replace '\{CATEGORY_ID\}', $categoryId
    $content = $content -replace '\{CATEGORY_NAME_VI\}', $categoryNameVi
    
    $filePath = "services\$serviceId.html"
    
    if (Test-Path $filePath) {
        $backupPath = "services\$serviceId.html.old"
        Copy-Item $filePath $backupPath -Force
    }
    
    Set-Content $filePath $content -Encoding UTF8
    $updatedCount++
    
    Write-Host "Updated: $serviceId.html - $serviceNameVi" -ForegroundColor Green
}

Write-Host ""
Write-Host "Summary:" -ForegroundColor Cyan
Write-Host "  Updated: $updatedCount pages" -ForegroundColor Green
Write-Host "  Skipped: $skippedCount pages" -ForegroundColor Yellow
Write-Host ""
Write-Host "Batch update complete!" -ForegroundColor Cyan
