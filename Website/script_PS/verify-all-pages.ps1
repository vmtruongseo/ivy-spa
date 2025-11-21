# Comprehensive Page Verification Script
# Checks all pages for required scripts and components

Write-Host "`n=== COMPREHENSIVE PAGE VERIFICATION ===" -ForegroundColor Cyan
Write-Host "Checking all HTML pages for required scripts and components`n" -ForegroundColor White

$mainPages = @(
    'home.html',
    'about.html',
    'services.html',
    'blog.html',
    'blog-detail.html',
    'videos.html',
    'promotions.html',
    'reviews.html',
    'pricing.html',
    'faq.html',
    'contact.html'
)

$requiredScripts = @{
    'i18n.js' = 'i18n\.js'
    'global-header.js' = 'global-header\.js'
    'global-search.js' = 'global-search\.js'
}

$issues = @()
$passedPages = @()

foreach ($page in $mainPages) {
    $path = $page
    
    if (-not (Test-Path $path)) {
        Write-Host "⚠ $page - FILE NOT FOUND" -ForegroundColor Yellow
        continue
    }
    
    $content = Get-Content $path -Raw
    $pageIssues = @()
    
    # Check for header component
    if ($content -match 'global-header') {
        # Determine which header type
        if ($content -match 'global-header-transparent-center') {
            $headerType = 'transparent-center'
        } elseif ($content -match 'global-header-center') {
            $headerType = 'center'
        } elseif ($content -match 'global-header\.html') {
            $headerType = 'regular'
        } else {
            $headerType = 'unknown'
        }
    } else {
        $headerType = 'NONE'
        $pageIssues += "No header component found"
    }
    
    # Check required scripts
    foreach ($script in $requiredScripts.Keys) {
        $pattern = $requiredScripts[$script]
        if ($content -notmatch $pattern) {
            $pageIssues += "Missing: $script"
        }
    }
    
    # Check mobile menu button
    $hasMobileBtn = $content -match 'mobile-menu-btn'
    
    # Check booking button has lg:inline-flex (hidden on mobile)
    $hasResponsiveBooking = $content -match 'lg:inline-flex.*booking'
    
    # Output results
    if ($pageIssues.Count -eq 0) {
        Write-Host "✅ $page" -ForegroundColor Green
        Write-Host "   Header: $headerType | Mobile Menu: $(if($hasMobileBtn){'✓'}else{'✗'}) | Responsive Booking: $(if($hasResponsiveBooking){'✓'}else{'✗'})" -ForegroundColor DarkGray
        $passedPages += $page
    } else {
        Write-Host "❌ $page" -ForegroundColor Red
        Write-Host "   Header: $headerType" -ForegroundColor Yellow
        foreach ($issue in $pageIssues) {
            Write-Host "   - $issue" -ForegroundColor Yellow
        }
        $issues += "$page : $($pageIssues -join ', ')"
    }
}

Write-Host "`n=== SUMMARY ===" -ForegroundColor Cyan
Write-Host "Passed: $($passedPages.Count) pages" -ForegroundColor Green
Write-Host "Issues: $($issues.Count) pages" -ForegroundColor $(if($issues.Count -eq 0){'Green'}else{'Red'})

if ($issues.Count -gt 0) {
    Write-Host "`nPages with issues:" -ForegroundColor Yellow
    foreach ($issue in $issues) {
        Write-Host "  - $issue" -ForegroundColor Yellow
    }
} else {
    Write-Host "`n🎉 ALL PAGES VERIFIED SUCCESSFULLY!" -ForegroundColor Green
}
