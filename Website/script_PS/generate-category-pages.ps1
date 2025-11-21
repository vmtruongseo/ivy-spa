# Generate Service Category Archive Pages from services.json
# PowerShell Script

$servicesJsonPath = "c:\Khach hang\IVY spa\Website\assets\data\services.json"
$templatePath = "c:\Khach hang\IVY spa\Website\services\facial-care.html"
$outputDir = "c:\Khach hang\IVY spa\Website\services"

# Read services.json
$servicesJson = Get-Content $servicesJsonPath -Raw | ConvertFrom-Json
$categories = $servicesJson.categories

# Read template
$template = Get-Content $templatePath -Raw

foreach ($category in $categories) {
    $categoryId = $category.id
    $categoryName = $category.name.vi
    $serviceCount = 5  # Default count
    
    # Skip if already exists (facial-care)
    $outputFile = Join-Path $outputDir "$categoryId.html"
    if (Test-Path $outputFile) {
        Write-Host "Skipping $categoryId (already exists)"
        continue
    }
    
    # Replace placeholders
    $content = $template `
        -replace 'Chăm Sóc Da Chuyên Sâu - 9 dịch vụ', "$categoryName - Dịch vụ cao cấp" `
        -replace 'Chăm Sóc Da Chuyên Sâu', $categoryName `
        -replace "categoryId: 'facial'", "categoryId: '$categoryId'" `
        -replace "excludeId: 'facial'", "excludeId: '$categoryId'"
    
    # Write file
    Set-Content -Path $outputFile -Value $content -Encoding UTF8
    Write-Host "Created: $categoryId.html"
}

Write-Host "Done! Created $(($categories.Count - 1)) category pages."
