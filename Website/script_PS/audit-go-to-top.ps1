# Audit Go To Top Button across all pages

Write-Host "=== AUDITING GO TO TOP BUTTON ===" -ForegroundColor Cyan
Write-Host ""

# Check all HTML files in Website root
$websiteRoot = "c:\Khach hang\IVY spa\Website"
$servicesDir = Join-Path $websiteRoot "services"

$allFiles = @()
$allFiles += Get-ChildItem -Path $websiteRoot -Filter "*.html" -File
$allFiles += Get-ChildItem -Path $servicesDir -Filter "*.html" -File

$withDiv = 0
$withComponent = 0
$withBoth = 0
$missing = @()

foreach ($file in $allFiles) {
    $content = Get-Content $file.FullName -Raw -Encoding UTF8
    
    $hasDiv = $content -match '<div id="goToTop"></div>'
    $hasComponent = $content -match "id: 'goToTop'" -or $content -match 'components/go-to-top.html'
    
    if ($hasDiv) { $withDiv++ }
    if ($hasComponent) { $withComponent++ }
    if ($hasDiv -and $hasComponent) { $withBoth++ }
    
    if (-not ($hasDiv -and $hasComponent)) {
        $missing += [PSCustomObject]@{
            File = $file.Name
            Path = $file.DirectoryName -replace [regex]::Escape($websiteRoot), "Website"
            HasDiv = $hasDiv
            HasComponent = $hasComponent
        }
    }
}

Write-Host "Total HTML files: $($allFiles.Count)" -ForegroundColor White
Write-Host "Files with <div id=goToTop>: $withDiv" -ForegroundColor Cyan
Write-Host "Files with component loader: $withComponent" -ForegroundColor Cyan
Write-Host "Files with BOTH (working): $withBoth" -ForegroundColor Green
Write-Host ""

if ($missing.Count -gt 0) {
    Write-Host "=== FILES WITH ISSUES ($($missing.Count)) ===" -ForegroundColor Yellow
    Write-Host ""
    $missing | Format-Table -AutoSize
} else {
    Write-Host "All pages have Go To Top button properly configured!" -ForegroundColor Green
}
