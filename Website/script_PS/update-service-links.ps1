# 🔗 Update Service Links - Find & Replace Script
# Purpose: Update all internal links to use new dynamic URL format
# Author: IVY Beauty & Spa Dev Team
# Date: November 14, 2025

Write-Host "🔗 Service Links Migration Tool" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""

$websiteDir = "c:\Khach hang\IVY spa\Website"

# Files to update
$filesToUpdate = @(
    "services.html",
    "home.html",
    "index.html",
    "category.html",
    "components\services\related-services.html",
    "components\services\service-listing.html",
    "components\services\services-listing-grid.html",
    "components\services\category-services-grid.html",
    "components\services\category-services-grid-dynamic.html",
    "components\homepage\service-matrix.html"
)

# Get all service slugs from services.json
$servicesJsonPath = "$websiteDir\assets\data\services.json"

if (!(Test-Path $servicesJsonPath)) {
    Write-Host "❌ Error: services.json not found at $servicesJsonPath" -ForegroundColor Red
    exit
}

Write-Host "📖 Reading services.json..." -ForegroundColor Yellow
$servicesData = Get-Content $servicesJsonPath -Raw | ConvertFrom-Json
$serviceSlugs = $servicesData.services | ForEach-Object { if ($_.slug) { $_.slug } else { $_.id } }

Write-Host "✅ Found $($serviceSlugs.Count) services" -ForegroundColor Green
Write-Host ""

# Patterns to find and replace
$patterns = @()

foreach ($slug in $serviceSlugs) {
    $patterns += @{
        Old = "services/$slug.html"
        New = "service-detail.html?id=$slug"
    }
    $patterns += @{
        Old = "services\/$slug.html"  # Escaped slash
        New = "service-detail.html?id=$slug"
    }
    $patterns += @{
        Old = "../services/$slug.html"
        New = "../service-detail.html?id=$slug"
    }
}

Write-Host "📝 Preparing to update $($filesToUpdate.Count) files..." -ForegroundColor Cyan
Write-Host ""

# Backup directory
$backupDir = "$websiteDir\docs\backup-before-link-migration"
if (!(Test-Path $backupDir)) {
    New-Item -ItemType Directory -Path $backupDir -Force | Out-Null
}

$totalReplacements = 0

foreach ($relativeFile in $filesToUpdate) {
    $filePath = Join-Path $websiteDir $relativeFile
    
    if (!(Test-Path $filePath)) {
        Write-Host "⚠️  Skipped (not found): $relativeFile" -ForegroundColor Yellow
        continue
    }
    
    # Backup original file
    $backupPath = Join-Path $backupDir $relativeFile
    $backupFolder = Split-Path $backupPath -Parent
    if (!(Test-Path $backupFolder)) {
        New-Item -ItemType Directory -Path $backupFolder -Force | Out-Null
    }
    Copy-Item $filePath -Destination $backupPath -Force
    
    # Read file content
    $content = Get-Content $filePath -Raw -Encoding UTF8
    $originalContent = $content
    $fileReplacements = 0
    
    # Apply all patterns
    foreach ($pattern in $patterns) {
        $oldPattern = $pattern.Old
        $newPattern = $pattern.New
        
        # Count matches before replacing
        $matches = [regex]::Matches($content, [regex]::Escape($oldPattern))
        
        if ($matches.Count -gt 0) {
            $content = $content -replace [regex]::Escape($oldPattern), $newPattern
            $fileReplacements += $matches.Count
        }
    }
    
    # Write updated content if changes were made
    if ($fileReplacements -gt 0) {
        Set-Content -Path $filePath -Value $content -Encoding UTF8 -Force
        Write-Host "✅ $relativeFile - $fileReplacements replacements" -ForegroundColor Green
        $totalReplacements += $fileReplacements
    } else {
        Write-Host "⚪ $relativeFile - No changes needed" -ForegroundColor Gray
    }
}

Write-Host ""
Write-Host "================================" -ForegroundColor Cyan
Write-Host "✅ Link Migration Complete!" -ForegroundColor Green
Write-Host ""
Write-Host "📊 Summary:" -ForegroundColor Cyan
Write-Host "   Total replacements: $totalReplacements" -ForegroundColor White
Write-Host "   Files updated: $($filesToUpdate.Count)" -ForegroundColor White
Write-Host "   Backup location: $backupDir" -ForegroundColor White
Write-Host ""
Write-Host "🔍 Next Steps:" -ForegroundColor Yellow
Write-Host "   1. Review changes in updated files" -ForegroundColor White
Write-Host "   2. Test service links in browser" -ForegroundColor White
Write-Host "   3. Check for any missed links (search for 'services/')" -ForegroundColor White
Write-Host ""

# Generate report
$reportPath = "$backupDir\link-migration-report.txt"
$report = @"
Service Links Migration Report
Generated: $(Get-Date -Format "yyyy-MM-dd HH:mm:ss")

Total Replacements: $totalReplacements
Files Updated: $($filesToUpdate.Count)
Services Migrated: $($serviceSlugs.Count)

Pattern Examples:
================================
services/hydrafacial.html → service-detail.html?id=hydrafacial
services/laser-bikini.html → service-detail.html?id=laser-bikini
../services/noi-mi-classic.html → ../service-detail.html?id=noi-mi-classic

Files Updated:
================================
$($filesToUpdate -join "`n")

Backup Location:
================================
$backupDir

"@

Set-Content -Path $reportPath -Value $report
Write-Host "📋 Report saved: $reportPath" -ForegroundColor Cyan
Write-Host ""
