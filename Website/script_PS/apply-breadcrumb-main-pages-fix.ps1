# ============================================
# Apply Breadcrumb to Main Pages - CORRECTED
# ============================================
$OutputEncoding = [System.Text.Encoding]::UTF8
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

Write-Host "`n============================================" -ForegroundColor Cyan
Write-Host "Apply Breadcrumb to Main Pages (Website folder)" -ForegroundColor Cyan
Write-Host "============================================`n" -ForegroundColor Cyan

$pages = @{
    "faq.html" = @{ vi = "Cau Hoi"; en = "FAQ" }
    "videos.html" = @{ vi = "Video"; en = "Videos" }
    "pricing.html" = @{ vi = "Bang Gia"; en = "Pricing" }
    "locations.html" = @{ vi = "Chi Nhanh"; en = "Locations" }
}

$updatedCount = 0

foreach ($file in $pages.Keys) {
    Write-Host "Processing: $file..." -ForegroundColor Yellow
    
    if (-not (Test-Path $file)) {
        Write-Host "   [!] File not found: $file" -ForegroundColor Red
        continue
    }
    
    $content = Get-Content $file -Raw -Encoding UTF8
    $pageLabel = $pages[$file]
    
    # 1. Check if already has breadcrumb
    if ($content -match '<div id="breadcrumb"></div>') {
        Write-Host "   [SKIP] Already has breadcrumb div" -ForegroundColor Green
        continue
    }
    
    # 2. Insert breadcrumb div after search panel
    $patterns = @(
        '(<div id="search-panel-placeholder"></div>)',
        '(<div id="searchPanel"></div>)',
        '(<div id="globalSearchPanel"></div>)',
        '(<div id="header-placeholder"></div>)'
    )
    
    $inserted = $false
    foreach ($pattern in $patterns) {
        if ($content -match $pattern) {
            $content = $content -replace $pattern, "`$1`r`n`r`n  <!-- Breadcrumb -->`r`n  <div id=`"breadcrumb`"></div>"
            Write-Host "   [+] Inserted breadcrumb div" -ForegroundColor Green
            $inserted = $true
            break
        }
    }
    
    if (-not $inserted) {
        Write-Host "   [!] Could not find insertion point for breadcrumb div" -ForegroundColor Red
        continue
    }
    
    # 3. Add initBreadcrumb function before "// Responsive" or similar comment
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
            { label: 'nav.home', href: 'home.html', icon: 'home' },
            { label: { vi: '$($pageLabel.vi)', en: '$($pageLabel.en)' } }
          ]
        });
        
        breadcrumb.render();
      } catch (error) {
        console.error('Error initializing breadcrumb:', error);
      }
    }
"@
    
    # Find insertion point for function (before responsive code or end of script)
    if ($content -match '(\s+)\/\/ Responsive') {
        $content = $content -replace '(\s+)(\/\/ Responsive)', "$initFunction`r`n`$1`$2"
        Write-Host "   [+] Added initBreadcrumb function" -ForegroundColor Green
    }
    elseif ($content -match '(\s+)<\/script>') {
        $content = $content -replace '(\s+)(<\/script>)', "$initFunction`r`n`$1`$2"
        Write-Host "   [+] Added initBreadcrumb function at end of script" -ForegroundColor Green
    }
    else {
        Write-Host "   [!] Could not find insertion point for function" -ForegroundColor Red
        continue
    }
    
    # 4. Add initBreadcrumb() call in Promise.all().then()
    if ($content -match '(Promise\.all\(.*?\)\.then\(\(\) => \{)(\r?\n)(\s+)') {
        $indent = $matches[3]
        $content = $content -replace '(Promise\.all\(.*?\)\.then\(\(\) => \{)(\r?\n)', "`$1`$2$indent// Initialize breadcrumb`$2${indent}initBreadcrumb();`$2`$2"
        Write-Host "   [+] Added initBreadcrumb() call in Promise.all().then()" -ForegroundColor Green
    }
    else {
        Write-Host "   [!] Could not find Promise.all().then() to add call" -ForegroundColor Red
        continue
    }
    
    # 5. Save file with UTF-8 no BOM
    $utf8NoBom = New-Object System.Text.UTF8Encoding $false
    [System.IO.File]::WriteAllText((Resolve-Path $file).Path, $content, $utf8NoBom)
    
    Write-Host "   [SUCCESS] Updated $file" -ForegroundColor Green
    $updatedCount++
}

Write-Host "`n============================================" -ForegroundColor Cyan
Write-Host "Updated: $updatedCount files" -ForegroundColor Green
Write-Host "============================================`n" -ForegroundColor Cyan
