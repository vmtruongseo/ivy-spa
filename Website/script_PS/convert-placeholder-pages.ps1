# Update Remaining Placeholder Pages - Batch 2
$ErrorActionPreference = "Stop"

Write-Host "IVY SPA - Placeholder Pages Converter" -ForegroundColor Cyan
Write-Host "Batch 2: 14 Remaining Services" -ForegroundColor Cyan
Write-Host ""

# Read template
$templatePath = "_service-detail-template-dynamic.html"
$template = Get-Content $templatePath -Raw -Encoding UTF8
Write-Host "Template loaded" -ForegroundColor Green

# Read services.json
$servicesJsonPath = "assets\data\services.json"
$servicesData = Get-Content $servicesJsonPath -Raw -Encoding UTF8 | ConvertFrom-Json
Write-Host "Services data loaded" -ForegroundColor Green
Write-Host ""

# 14 placeholder service IDs to convert
$placeholderServices = @(
    "body-care",
    "facial-care", 
    "skin-treatment",
    "cham-soc-lao-hoa",
    "cham-soc-mun",
    "cham-soc-toan-than",
    "lash-extensions",
    "noi-mi-3d",
    "noi-mi-4d",
    "noi-mi-5d",
    "noi-mi-classic",
    "noi-mi-hybrid",
    "noi-mi-volume",
    "massage-thai"
)

Write-Host "Services to convert: $($placeholderServices.Count)" -ForegroundColor Yellow
Write-Host ""

$updatedCount = 0
$skippedCount = 0

foreach ($serviceId in $placeholderServices) {
    $service = $servicesData.services | Where-Object { $_.id -eq $serviceId }
    
    if (-not $service) {
        Write-Host "Skipping: $serviceId - not found in services.json" -ForegroundColor Yellow
        $skippedCount++
        continue
    }
    
    $category = $servicesData.categories | Where-Object { $_.id -eq $service.categoryId }
    
    $serviceNameVi = $service.name.vi
    $serviceNameEn = $service.name.en
    $categoryId = $service.categoryId
    $categoryNameVi = if ($category) { $category.name.vi } else { "Dich Vu" }
    $categoryNameEn = if ($category) { $category.name.en } else { "Services" }
    
    $content = $template
    $content = $content -replace '\{SERVICE_ID\}', $serviceId
    $content = $content -replace '\{SERVICE_NAME_VI\}', $serviceNameVi
    $content = $content -replace '\{SERVICE_NAME_EN\}', $serviceNameEn
    $content = $content -replace '\{CATEGORY_ID\}', $categoryId
    $content = $content -replace '\{CATEGORY_NAME_VI\}', $categoryNameVi
    $content = $content -replace '\{CATEGORY_NAME_EN\}', $categoryNameEn
    
    $filePath = "services\$serviceId.html"
    $backupPath = "services\$serviceId.html.backup"
    
    if (-not (Test-Path $filePath)) {
        Write-Host "File not found: $filePath - skipping" -ForegroundColor Yellow
        $skippedCount++
        continue
    }
    
    if (Test-Path $filePath) {
        Copy-Item $filePath $backupPath -Force
    }
    
    [System.IO.File]::WriteAllText(
        (Resolve-Path $filePath).Path,
        $content,
        [System.Text.UTF8Encoding]::new($false)
    )
    
    $updatedCount++
    Write-Host "Updated: $serviceId.html - $serviceNameVi" -ForegroundColor Green
}

Write-Host ""
Write-Host "SUMMARY" -ForegroundColor Cyan
Write-Host "Updated: $updatedCount pages" -ForegroundColor Green
Write-Host "Skipped: $skippedCount pages" -ForegroundColor Yellow
Write-Host ""
Write-Host "Conversion complete!" -ForegroundColor Green
