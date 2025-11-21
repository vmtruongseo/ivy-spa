# Add Testimonials Section to Service Detail Pages
# This script adds testimonials slider after serviceReviews section

Write-Host "Adding testimonials to service detail pages..." -ForegroundColor Cyan

# Find all service detail pages (exclude category pages)
$servicePages = Get-ChildItem "Website\services\*.html" | Where-Object {
    $_.Name -notmatch '^(body-treatment|facial|head-spa|laser-hair-removal|lashes|massage|medical-treatment|packages|permanent-makeup|pmu|waxing|anti-aging)\.html$'
}

$updatedCount = 0
$skippedCount = 0
$errorCount = 0

foreach ($file in $servicePages) {
    try {
        $content = Get-Content -Path $file.FullName -Raw -Encoding UTF8
        
        # Check if already has testimonials section
        if ($content -match "testimonials|customer-testimonials-slider") {
            Write-Host "  Already has testimonials: $($file.Name)" -ForegroundColor Gray
            $skippedCount++
            continue
        }
        
        # Check if has serviceReviews
        if ($content -notmatch '<div id="serviceReviews"></div>') {
            Write-Host "  No serviceReviews found: $($file.Name)" -ForegroundColor Yellow
            $errorCount++
            continue
        }
        
        # Step 1: Add testimonials div after serviceReviews
        $htmlPattern = '(\s+<div id="serviceReviews"></div>)'
        $htmlReplacement = '$1' + "`n`n        <!-- Customer Testimonials -->`n        <div id=`"testimonials`"></div>"
        
        $content = $content -replace $htmlPattern, $htmlReplacement
        
        # Step 2: Find and update components array
        # Try to find the components array pattern
        if ($content -match "const components = \[") {
            # Look for serviceReviews component
            $componentPattern = "(\s+{ id: 'serviceReviews', path: '[^']+' },)"
            $componentReplacement = '$1' + "`n                { id: 'testimonials', path: '../components/shared/customer-testimonials-slider.html' },"
            
            if ($content -match $componentPattern) {
                $content = $content -replace $componentPattern, $componentReplacement
                
                # Write back to file
                Set-Content -Path $file.FullName -Value $content -Encoding UTF8 -NoNewline
                
                Write-Host "  Updated: $($file.Name)" -ForegroundColor Green
                $updatedCount++
            } else {
                Write-Host "  Could not find serviceReviews component: $($file.Name)" -ForegroundColor Yellow
                $errorCount++
            }
        } else {
            Write-Host "  No components array found: $($file.Name)" -ForegroundColor Yellow
            $errorCount++
        }
        
    } catch {
        Write-Host "  Error processing: $($file.Name) - $_" -ForegroundColor Red
        $errorCount++
    }
}

Write-Host "`nSummary:" -ForegroundColor Cyan
Write-Host "  Total files: $($servicePages.Count)" -ForegroundColor White
Write-Host "  Updated: $updatedCount" -ForegroundColor Green
Write-Host "  Skipped: $skippedCount" -ForegroundColor Gray
Write-Host "  Errors: $errorCount" -ForegroundColor $(if ($errorCount -gt 0) { "Yellow" } else { "Gray" })
