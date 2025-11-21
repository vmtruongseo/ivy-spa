# ============================================
# Apply Breadcrumb to Main Pages
# ============================================
# CRITICAL: Set UTF-8 encoding to handle Vietnamese characters
$OutputEncoding = [System.Text.Encoding]::UTF8
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

Write-Host "`n============================================" -ForegroundColor Cyan
Write-Host "Apply Breadcrumb to Main Pages" -ForegroundColor Cyan
Write-Host "============================================`n" -ForegroundColor Cyan

# Define main pages with their breadcrumb configs
$mainPages = @(
    @{
        file = "home.html"
        skipBreadcrumb = $true # Home page doesn't need breadcrumb
        reason = "Home page - no breadcrumb needed"
    },
    @{
        file = "about.html"
        label = @{ key = "nav.about"; fallback = @{ vi = "Ve Chung Toi"; en = "About Us" } }
    },
    @{
        file = "services.html"
        label = @{ key = "nav.services"; fallback = @{ vi = "Dich Vu"; en = "Services" } }
    },
    @{
        file = "blog.html"
        label = @{ key = "nav.blog"; fallback = @{ vi = "Blog"; en = "Blog" } }
    },
    @{
        file = "blog-detail.html"
        skipBreadcrumb = $true
        reason = "Dynamic page - breadcrumb handled by script"
    },
    @{
        file = "contact.html"
        label = @{ key = "nav.contact"; fallback = @{ vi = "Lien He"; en = "Contact" } }
    },
    @{
        file = "faq.html"
        label = @{ key = "nav.faq"; fallback = @{ vi = "Cau Hoi"; en = "FAQ" } }
    },
    @{
        file = "promotions.html"
        label = @{ key = "nav.promotions"; fallback = @{ vi = "Khuyen Mai"; en = "Promotions" } }
    },
    @{
        file = "reviews.html"
        label = @{ key = "nav.reviews"; fallback = @{ vi = "Danh Gia"; en = "Reviews" } }
    },
    @{
        file = "videos.html"
        label = @{ key = "nav.videos"; fallback = @{ vi = "Video"; en = "Videos" } }
    },
    @{
        file = "pricing.html"
        label = @{ key = "nav.pricing"; fallback = @{ vi = "Bang Gia"; en = "Pricing" } }
    },
    @{
        file = "locations.html"
        label = @{ key = "nav.locations"; fallback = @{ vi = "Chi Nhanh"; en = "Locations" } }
    }
)

$updatedCount = 0
$skippedCount = 0
$failedCount = 0

foreach ($page in $mainPages) {
    $filePath = $page.file
    
    Write-Host "Processing: $filePath..." -ForegroundColor Yellow
    
    # Check if file exists
    if (-not (Test-Path $filePath)) {
        Write-Host "   [!] File not found: $filePath" -ForegroundColor Red
        $failedCount++
        continue
    }
    
    # Skip if specified
    if ($page.skipBreadcrumb) {
        Write-Host "   [SKIP] $($page.reason)" -ForegroundColor Gray
        $skippedCount++
        continue
    }
    
    # Read file content with UTF-8 encoding
    $content = Get-Content $filePath -Raw -Encoding UTF8
    
    # First, remove old hardcoded breadcrumb if exists
    $oldBreadcrumbPatterns = @(
        '(?s)<!-- Breadcrumb -->\s*<nav class="breadcrumb-container">.*?</nav>',
        '(?s)<nav class="breadcrumb-container">.*?</nav>',
        '(?s)<!-- Breadcrumb -->\s*<div class="max-w-7xl mx-auto px-6 pt-6">.*?</div>\s*</div>'
    )
    
    foreach ($pattern in $oldBreadcrumbPatterns) {
        if ($content -match $pattern) {
            $content = $content -replace $pattern, ''
            Write-Host "   [-] Removed old hardcoded breadcrumb" -ForegroundColor Yellow
        }
    }
    
    # Check if already has breadcrumb div
    if ($content -match '<div id="breadcrumb"></div>') {
        Write-Host "   [OK] Already has breadcrumb component" -ForegroundColor Green
        $skippedCount++
        continue
    }
    
    # 1. Add breadcrumb div after global search panel
    $breadcrumbDiv = '    <!-- Breadcrumb (auto-loaded by centralized system) -->
    <div id="breadcrumb"></div>'
    
    # Try multiple insertion patterns
    $inserted = $false
    
    # Pattern 1: After globalSearchPanel
    if ($content -match '(?s)(<div id="globalSearchPanel"></div>)(.*?)(<main|<!-- Main Content -->)') {
        $content = $content -replace '(?s)(<div id="globalSearchPanel"></div>)(.*?)(<main|<!-- Main Content -->)', "`$1`n`n$breadcrumbDiv`n`n    `$3"
        Write-Host "   [+] Added breadcrumb div (after globalSearchPanel)" -ForegroundColor Green
        $inserted = $true
    }
    # Pattern 2: After search-panel-placeholder
    elseif ($content -match '(?s)(<div id="search-panel-placeholder"></div>)(.*?)(<section|<!-- )') {
        $content = $content -replace '(?s)(<div id="search-panel-placeholder"></div>)(.*?)(<section|<!-- )', "`$1`n`n  $breadcrumbDiv`n`n  `$3"
        Write-Host "   [+] Added breadcrumb div (after search-panel-placeholder)" -ForegroundColor Green
        $inserted = $true
    }
    # Pattern 3: After searchPanel (without hyphen)
    elseif ($content -match '(?s)(<div id="searchPanel"></div>)(.*?)(<main|<!-- )') {
        $content = $content -replace '(?s)(<div id="searchPanel"></div>)(.*?)(<main|<!-- )', "`$1`n`n  $breadcrumbDiv`n`n  `$3"
        Write-Host "   [+] Added breadcrumb div (after searchPanel)" -ForegroundColor Green
        $inserted = $true
    }
    # Pattern 4: After header (if no search panel)
    elseif ($content -match '(?s)(<div id="header"></div>)(.*?)(<main|<!-- Main Content -->|<nav)') {
        $content = $content -replace '(?s)(<div id="header"></div>)(.*?)(<main|<!-- Main Content -->|<nav)', "`$1`n`n  $breadcrumbDiv`n`n  `$3"
        Write-Host "   [+] Added breadcrumb div (after header)" -ForegroundColor Green
        $inserted = $true
    }
    # Pattern 5: After header-placeholder (if no search panel)
    elseif ($content -match '(?s)(<div id="header-placeholder"></div>)(.*?)(<section|<!-- )') {
        $content = $content -replace '(?s)(<div id="header-placeholder"></div>)(.*?)(<section|<!-- )', "`$1`n`n  $breadcrumbDiv`n`n  `$3"
        Write-Host "   [+] Added breadcrumb div (after header-placeholder)" -ForegroundColor Green
        $inserted = $true
    }
    
    if (-not $inserted) {
        Write-Host "   [!] Could not find insertion point for breadcrumb div" -ForegroundColor Red
        $failedCount++
        continue
    }
    
    # 2. Check if page uses inline script or script-manager.js
    $usesScriptManager = $content -match 'script-manager\.js'
    $usesInlineScript = $content -match 'async function initPage\(\)'
    $usesPromiseAll = $content -match 'Promise\.all\(' # More flexible pattern
    
    if ($usesScriptManager) {
        Write-Host "   [INFO] Page uses script-manager.js - breadcrumb will be auto-loaded" -ForegroundColor Cyan
    }
    elseif ($usesPromiseAll) {
        # Add initBreadcrumb function and call it in Promise.all().then()
        $labelKey = $page.label.key
        $labelVi = $page.label.fallback.vi
        $labelEn = $page.label.fallback.en
        
        $initBreadcrumbFunction = @"
    
    // Initialize breadcrumb
    async function initBreadcrumb() {
      try {
        const { default: BreadcrumbRenderer } = await import('./assets/js/breadcrumb-renderer.js');
        const container = document.getElementById('breadcrumb');
        if (!container) return;
        
        container.innerHTML = ``
          <nav class="breadcrumb" role="navigation" aria-label="Breadcrumb">
            <div class="container mx-auto px-6">
              <ol class="breadcrumb-list" itemscope itemtype="https://schema.org/BreadcrumbList">
              </ol>
            </div>
          </nav>
        ``;
        
        const breadcrumb = new BreadcrumbRenderer({
          containerId: 'breadcrumb',
          items: [
            { label: 'nav.home', href: 'home.html', icon: 'home' },
            { label: { vi: '$labelVi', en: '$labelEn' } }
          ]
        });
        
        breadcrumb.render();
      } catch (error) {
        console.error('Error initializing breadcrumb:', error);
      }
    }
"@
        
        # Insert before Promise.all
        if ($content -match 'Promise\.all\(') {
            $content = $content -replace '(Promise\.all\()', "$initBreadcrumbFunction`n`n    `$1"
            Write-Host "   [+] Added initBreadcrumb function" -ForegroundColor Green
            
            # Add initBreadcrumb call in .then() - try multiple patterns
            if ($content -match '(console\.log\(.*All.*components loaded.*\);)') {
                $content = $content -replace '(console\.log\(.*All.*components loaded.*\);)', "// Initialize breadcrumb`n      initBreadcrumb();`n      `$1"
                Write-Host "   [+] Added initBreadcrumb call (pattern 1)" -ForegroundColor Green
            }
            elseif ($content -match '(\}\)\.then\(\(\) => \{)') {
                $content = $content -replace '(\}\)\.then\(\(\) => \{)', "`$1`n      // Initialize breadcrumb`n      initBreadcrumb();`n"
                Write-Host "   [+] Added initBreadcrumb call (pattern 2)" -ForegroundColor Green
            }
            else {
                Write-Host "   [!] Could not find .then() to add initBreadcrumb call" -ForegroundColor Yellow
            }
        } else {
            Write-Host "   [!] Could not find Promise.all pattern" -ForegroundColor Red
            $failedCount++
            continue
        }
    }
    elseif ($usesInlineScript) {
        # Add initBreadcrumb function before initPage
        $labelKey = $page.label.key
        $labelVi = $page.label.fallback.vi
        $labelEn = $page.label.fallback.en
        
        $initBreadcrumbFunction = @"
            
            async function initBreadcrumb() {
                try {
                    const { default: BreadcrumbRenderer } = await import('./assets/js/breadcrumb-renderer.js');
                    const container = document.getElementById('breadcrumb');
                    if (!container) return;
                    
                    container.innerHTML = ``
                        <nav class="breadcrumb" role="navigation" aria-label="Breadcrumb">
                            <div class="container mx-auto px-6">
                                <ol class="breadcrumb-list" itemscope itemtype="https://schema.org/BreadcrumbList">
                                </ol>
                            </div>
                        </nav>
                    ``;
                    
                    const breadcrumb = new BreadcrumbRenderer({
                        containerId: 'breadcrumb',
                        items: [
                            { label: 'nav.home', href: 'home.html', icon: 'home' },
                            { label: { vi: '$labelVi', en: '$labelEn' } }
                        ]
                    });
                    
                    breadcrumb.render();
                } catch (error) {
                    console.error('Error initializing breadcrumb:', error);
                }
            }
"@
        
        # Insert before initPage function
        if ($content -match 'async function initPage\(\)') {
            $content = $content -replace '(async function initPage\(\))', "$initBreadcrumbFunction`n`n            `$1"
            Write-Host "   [+] Added initBreadcrumb function" -ForegroundColor Green
            
            # Add initBreadcrumb call after loadAllComponents
            if ($content -match 'await loadAllComponents\(\);') {
                $content = $content -replace '(await loadAllComponents\(\);)', "`$1`n                await initBreadcrumb();"
                Write-Host "   [+] Added initBreadcrumb call" -ForegroundColor Green
            }
        } else {
            Write-Host "   [!] Could not find initPage function" -ForegroundColor Red
            $failedCount++
            continue
        }
    }
    else {
        Write-Host "   [!] Unknown script initialization method" -ForegroundColor Red
        $failedCount++
        continue
    }
    
    # Save file with UTF-8 encoding (NO BOM)
    $utf8NoBom = New-Object System.Text.UTF8Encoding $false
    [System.IO.File]::WriteAllText($filePath, $content, $utf8NoBom)
    
    Write-Host "   [SUCCESS] Updated $filePath" -ForegroundColor Green
    $updatedCount++
}

Write-Host "`n============================================" -ForegroundColor Cyan
Write-Host "Summary:" -ForegroundColor Cyan
Write-Host "  Updated: $updatedCount files" -ForegroundColor Green
Write-Host "  Skipped: $skippedCount files" -ForegroundColor Yellow
Write-Host "  Failed:  $failedCount files" -ForegroundColor Red
Write-Host "============================================`n" -ForegroundColor Cyan
