#Requires -Version 5.1
$ErrorActionPreference = 'Stop'
$OutputEncoding = [System.Text.Encoding]::UTF8
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

Write-Host "=== ADD SERVICE DATA LOADER TO SERVICE PAGES ===" -ForegroundColor Cyan
Write-Host ""

$servicesDir = "services"
$serviceFiles = Get-ChildItem -Path $servicesDir -Filter "*.html" | Where-Object { 
    $_.Name -notlike "_*" -and 
    $_.Name -notlike ".*" -and
    $_.Name -notlike "facial.html" -and
    $_.Name -notlike "massage.html" -and
    $_.Name -notlike "lashes.html" -and
    $_.Name -notlike "pmu.html" -and
    $_.Name -notlike "laser-hair-removal.html" -and
    $_.Name -notlike "waxing.html" -and
    $_.Name -notlike "packages.html" -and
    $_.Name -notlike "body-treatment.html" -and
    $_.Name -notlike "head-spa.html" -and
    $_.Name -notlike "advanced-treatment.html" -and
    $_.Name -notlike "medical-treatment.html" -and
    $_.Name -notlike "anti-aging.html"
}

$fixed = 0
$skipped = 0
$errors = 0

$loaderScript = @'
    <!-- Service Data Loader -->
    <script>
    (async function() {
        'use strict';
        
        // Extract slug from filename
        const slug = window.location.pathname.split('/').pop().replace('.html', '');
        
        try {
            // Load services.json
            const response = await fetch('../assets/data/services.json');
            const data = await response.json();
            
            // Find service by slug
            const service = data.services.find(s => s.slug === slug || s.id === slug);
            
            if (service) {
                // Find category info
                const category = data.categories.find(c => c.id === service.categoryId);
                
                // Set global serviceData
                window.serviceData = {
                    id: service.id,
                    slug: service.slug,
                    name: service.name,
                    categoryId: service.categoryId,
                    categoryName: category ? category.name : null,
                    duration: service.duration,
                    price: service.price,
                    description: service.description || { vi: '', en: '' },
                    benefits: service.benefits || [],
                    process: service.process || [],
                    faqs: service.faqs || [],
                    images: service.images || [],
                    tags: service.tags || []
                };
                
                console.log('✅ Service data loaded:', slug);
            } else {
                console.warn('⚠️ Service not found in services.json:', slug);
            }
        } catch (error) {
            console.error('❌ Error loading service data:', error);
        }
    })();
    </script>
'@

foreach ($file in $serviceFiles) {
    $filePath = $file.FullName
    $fileName = $file.Name
    
    try {
        $content = [System.IO.File]::ReadAllText($filePath, [System.Text.Encoding]::UTF8)
        
        # Check if already has service data loader
        if ($content -match 'window\.serviceData =') {
            Write-Host "  [SKIP] $fileName - already has serviceData" -ForegroundColor Yellow
            $skipped++
            continue
        }
        
        # Check if has component loader structure
        if ($content -notmatch '<!-- Component Loader Script -->') {
            Write-Host "  [SKIP] $fileName - no component loader found" -ForegroundColor Yellow
            $skipped++
            continue
        }
        
        # Insert service data loader BEFORE component loader
        $pattern = '(\s+)<!-- Component Loader Script -->'
        $replacement = "`$1$loaderScript`r`n`$1<!-- Component Loader Script -->"
        
        $newContent = $content -replace $pattern, $replacement
        
        if ($newContent -ne $content) {
            # Write file with UTF-8 encoding (no BOM)
            $utf8NoBom = New-Object System.Text.UTF8Encoding $false
            [System.IO.File]::WriteAllText($filePath, $newContent, $utf8NoBom)
            
            Write-Host "  [OK] $fileName" -ForegroundColor Green
            $fixed++
        } else {
            Write-Host "  [ERROR] $fileName - pattern not matched" -ForegroundColor Red
            $errors++
        }
    }
    catch {
        Write-Host "  [ERROR] $fileName - $($_.Exception.Message)" -ForegroundColor Red
        $errors++
    }
}

Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "SUMMARY" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "Fixed:   $fixed files" -ForegroundColor Green
Write-Host "Skipped: $skipped files" -ForegroundColor Yellow
Write-Host "Errors:  $errors files" -ForegroundColor $(if ($errors -gt 0) { 'Red' } else { 'Gray' })
Write-Host "============================================" -ForegroundColor Cyan
