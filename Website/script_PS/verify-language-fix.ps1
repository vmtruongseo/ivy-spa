# Quick Verification Script - Language Switching
# Checks if all critical pages have required files

Write-Host "`n=== LANGUAGE SWITCHING - VERIFICATION ===" -ForegroundColor Cyan

$pages = @(
    @{Name="Home"; Path="home.html"; Header="global-header-transparent-center"},
    @{Name="About"; Path="about.html"; Header="global-header-center"},
    @{Name="Services"; Path="services.html"; Header="global-header-center"},
    @{Name="Blog"; Path="blog.html"; Header="global-header-center"},
    @{Name="Blog Detail"; Path="blog-detail.html"; Header="global-header-center"},
    @{Name="Videos"; Path="videos.html"; Header="global-header"},
    @{Name="Pricing"; Path="pricing.html"; Header="global-header-center"},
    @{Name="FAQ"; Path="faq.html"; Header="global-header-center"},
    @{Name="Contact"; Path="contact.html"; Header="global-header-center"}
)

$allPassed = $true

foreach ($page in $pages) {
    $path = $page.Path
    $name = $page.Name
    $header = $page.Header
    
    if (Test-Path $path) {
        $content = Get-Content $path -Raw
        
        # Check for i18n.js
        $hasI18n = $content -match 'i18n\.js'
        
        # Check for global-header.js
        $hasGlobalHeader = $content -match 'global-header\.js'
        
        # Check for correct header component
        $hasCorrectHeader = $content -match $header
        
        if ($hasI18n -and $hasGlobalHeader -and $hasCorrectHeader) {
            Write-Host "✅ $name" -ForegroundColor Green
        } else {
            Write-Host "❌ $name" -ForegroundColor Red
            if (-not $hasI18n) { Write-Host "   Missing: i18n.js" -ForegroundColor Yellow }
            if (-not $hasGlobalHeader) { Write-Host "   Missing: global-header.js" -ForegroundColor Yellow }
            if (-not $hasCorrectHeader) { Write-Host "   Wrong header: Expected $header" -ForegroundColor Yellow }
            $allPassed = $false
        }
    } else {
        Write-Host "⚠ $name - FILE NOT FOUND" -ForegroundColor Yellow
        $allPassed = $false
    }
}

# Check header components
Write-Host "`n=== HEADER COMPONENTS ===" -ForegroundColor Cyan

$headers = @(
    "components/global-header.html",
    "components/global-header-center.html",
    "components/global-header-transparent-center.html"
)

foreach ($header in $headers) {
    if (Test-Path $header) {
        $content = Get-Content $header -Raw
        
        # Check for localStorage-first pattern
        $hasLocalStorageFirst = $content -match "localStorage\.getItem\('ivy_language'\)"
        
        if ($hasLocalStorageFirst) {
            Write-Host "✅ $(Split-Path $header -Leaf) - localStorage-first ✓" -ForegroundColor Green
        } else {
            Write-Host "❌ $(Split-Path $header -Leaf) - Missing localStorage-first logic" -ForegroundColor Red
            $allPassed = $false
        }
    } else {
        Write-Host "⚠ $(Split-Path $header -Leaf) - NOT FOUND" -ForegroundColor Yellow
        $allPassed = $false
    }
}

# Check core JS files
Write-Host "`n=== CORE JS FILES ===" -ForegroundColor Cyan

$jsFiles = @(
    @{Name="global-header.js"; Pattern="syncLanguageButtonsWithStorage"},
    @{Name="i18n.js"; Pattern="_missingTranslationsLogged"}
)

foreach ($js in $jsFiles) {
    $path = "assets/js/$($js.Name)"
    if (Test-Path $path) {
        $content = Get-Content $path -Raw
        
        if ($content -match $js.Pattern) {
            Write-Host "✅ $($js.Name) - Enhanced ✓" -ForegroundColor Green
        } else {
            Write-Host "❌ $($js.Name) - Missing enhancement: $($js.Pattern)" -ForegroundColor Red
            $allPassed = $false
        }
    } else {
        Write-Host "⚠ $($js.Name) - NOT FOUND" -ForegroundColor Yellow
        $allPassed = $false
    }
}

# Service pages sample check
Write-Host "`n=== SERVICE PAGES (Sample) ===" -ForegroundColor Cyan

$serviceSamples = @("facial.html", "massage.html", "lashes.html")

foreach ($service in $serviceSamples) {
    $path = "services/$service"
    if (Test-Path $path) {
        $content = Get-Content $path -Raw
        
        $hasI18n = $content -match 'i18n\.js'
        
        if ($hasI18n) {
            Write-Host "✅ services/$service" -ForegroundColor Green
        } else {
            Write-Host "❌ services/$service - Missing i18n.js" -ForegroundColor Red
            $allPassed = $false
        }
    }
}

Write-Host "`n=== FINAL RESULT ===" -ForegroundColor White
if ($allPassed) {
    Write-Host "✅ ALL CHECKS PASSED - READY FOR DEPLOYMENT" -ForegroundColor Green
} else {
    Write-Host "❌ SOME CHECKS FAILED - REVIEW ABOVE" -ForegroundColor Red
}
