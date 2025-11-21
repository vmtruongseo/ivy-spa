# ============================================
# Fix Missing Breadcrumb Functions/Calls
# ============================================
$OutputEncoding = [System.Text.Encoding]::UTF8
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

Write-Host "`n============================================" -ForegroundColor Cyan
Write-Host "Fix Missing Breadcrumb Components" -ForegroundColor Cyan
Write-Host "============================================`n" -ForegroundColor Cyan

function Add-BreadcrumbToFile {
    param(
        [string]$filePath,
        [string]$labelVi,
        [string]$labelEn,
        [string]$categoryLabel = $null
    )
    
    $content = Get-Content $filePath -Raw -Encoding UTF8
    $fileName = Split-Path $filePath -Leaf
    
    # Check if already complete
    if ($content -match 'async function initBreadcrumb\(\)' -and $content -match 'initBreadcrumb\(\);') {
        Write-Host "   [SKIP] $fileName - Already complete" -ForegroundColor Green
        return $false
    }
    
    # Build breadcrumb items
    if ($categoryLabel) {
        # 3-level: Home > Category > Service
        $items = @"
            { label: 'nav.home', href: 'home.html', icon: 'home' },
            { label: '$categoryLabel', href: '../services.html' },
            { label: { vi: '$labelVi', en: '$labelEn' } }
"@
    } else {
        # 2-level: Home > Page
        $items = @"
            { label: 'nav.home', href: 'home.html', icon: 'home' },
            { label: { vi: '$labelVi', en: '$labelEn' } }
"@
    }
    
    # Add initBreadcrumb function
    $initFunction = @"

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
$items
          ]
        });
        
        breadcrumb.render();
      } catch (error) {
        console.error('Error initializing breadcrumb:', error);
      }
    }
"@
    
    # Find where to add function (before closing script tag or before certain patterns)
    if ($content -match '(\s+)// Load external JavaScript files') {
        $content = $content -replace '(\s+)(// Load external JavaScript files)', "$initFunction`r`n`$1`$2"
    }
    elseif ($content -match '(\s+)// Initialize theme from localStorage') {
        $content = $content -replace '(\s+)(// Initialize theme from localStorage)', "$initFunction`r`n    </script>`r`n`r`n    <script>`r`n`$1`$2"
    }
    elseif ($content -match '(\s+)\}\)\(\);(\r?\n)(\s+)</script>') {
        $content = $content -replace '(\s+\}\)\(\);)(\r?\n)(\s+)(</script>)', "`$1$initFunction`$2`$3`$4"
    }
    else {
        Write-Host "   [!] $fileName - Could not find insertion point for function" -ForegroundColor Red
        return $false
    }
    
    # Add initBreadcrumb() call in Promise.all().then()
    if ($content -match 'Promise\.all\([^\)]+\)[\s\S]*?\.then\(\(\) => \{') {
        # Find the .then() block and add call at the beginning
        $content = $content -replace '(Promise\.all\([^\)]+\)[\s\S]*?\.then\(\(\) => \{)(\r?\n)(\s+)', "`$1`$2`$3// Initialize breadcrumb`$2`$3initBreadcrumb();`$2`$2`$3"
    }
    else {
        Write-Host "   [!] $fileName - Could not find Promise.all().then()" -ForegroundColor Red
        return $false
    }
    
    # Save file
    $utf8NoBom = New-Object System.Text.UTF8Encoding $false
    [System.IO.File]::WriteAllText((Resolve-Path $filePath).Path, $content, $utf8NoBom)
    
    Write-Host "   [+] $fileName - Added function and call" -ForegroundColor Green
    return $true
}

# ============================================
# Fix Main Pages
# ============================================
Write-Host "MAIN PAGES" -ForegroundColor Yellow
Write-Host "----------------------------------------" -ForegroundColor Gray

$mainPages = @{
    "services.html" = @{ vi = "Dịch Vụ"; en = "Services" }
    "blog.html" = @{ vi = "Tin Tức"; en = "Blog" }
    "blog-detail.html" = @{ vi = "Chi Tiết Bài Viết"; en = "Article Details" }
    "promotions.html" = @{ vi = "Ưu Đãi"; en = "Promotions" }
    "reviews.html" = @{ vi = "Đánh Giá"; en = "Reviews" }
}

$fixedMain = 0
foreach ($file in $mainPages.Keys) {
    if (Test-Path $file) {
        $label = $mainPages[$file]
        if (Add-BreadcrumbToFile $file $label.vi $label.en) {
            $fixedMain++
        }
    }
}

Write-Host ""

# ============================================
# Fix Service Category Pages
# ============================================
Write-Host "SERVICE CATEGORY PAGES" -ForegroundColor Yellow
Write-Host "----------------------------------------" -ForegroundColor Gray

$categoryPages = @{
    "services/massage.html" = @{ vi = "Massage"; en = "Massage" }
    "services/lashes.html" = @{ vi = "Nối Mi"; en = "Eyelash Extensions" }
    "services/pmu.html" = @{ vi = "Phun Xăm Thẩm Mỹ"; en = "Permanent Makeup" }
    "services/laser-hair-removal.html" = @{ vi = "Triệt Lông Laser"; en = "Laser Hair Removal" }
    "services/waxing.html" = @{ vi = "Waxing"; en = "Waxing" }
    "services/packages.html" = @{ vi = "Gói Dịch Vụ"; en = "Service Packages" }
    "services/body-treatment.html" = @{ vi = "Chăm Sóc Body"; en = "Body Treatment" }
    "services/head-spa.html" = @{ vi = "Head Spa"; en = "Head Spa" }
    "services/advanced-treatment.html" = @{ vi = "Điều Trị Nâng Cao"; en = "Advanced Treatment" }
    "services/medical-treatment.html" = @{ vi = "Điều Trị Y Khoa"; en = "Medical Treatment" }
    "services/anti-aging.html" = @{ vi = "Chống Lão Hóa"; en = "Anti-Aging" }
}

$fixedCategory = 0
foreach ($file in $categoryPages.Keys) {
    if (Test-Path $file) {
        $label = $categoryPages[$file]
        if (Add-BreadcrumbToFile $file $label.vi $label.en) {
            $fixedCategory++
        }
    }
}

Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "Fixed: $fixedMain main pages, $fixedCategory category pages" -ForegroundColor Green
Write-Host "============================================`n" -ForegroundColor Cyan
