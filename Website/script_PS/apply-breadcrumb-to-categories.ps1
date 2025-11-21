# Apply Breadcrumb to Service Category Pages
# Replaces hardcoded breadcrumb with dynamic i18n breadcrumb component

$categoryPages = @(
    @{ file = "facial.html"; label = @{ vi = "Chăm Sóc Da Chuyên Sâu"; en = "Professional Facials" } },
    @{ file = "medical-treatment.html"; label = @{ vi = "Điều Trị Da Y Khoa"; en = "Medical Skin Treatments" } },
    @{ file = "advanced-treatment.html"; label = @{ vi = "Điều Trị Da Nâng Cao"; en = "Advanced Treatments" } },
    @{ file = "anti-aging.html"; label = @{ vi = "Nâng Cơ & Trẻ Hoá Da"; en = "Anti-Aging & Lifting" } },
    @{ file = "head-spa.html"; label = @{ vi = "Head Spa & Gội Dưỡng Sinh"; en = "Head Spa & Hair Care" } },
    @{ file = "body-treatment.html"; label = @{ vi = "Chăm Sóc Body"; en = "Body Care" } },
    @{ file = "massage.html"; label = @{ vi = "Massage & Thư Giãn"; en = "Massage & Relaxation" } },
    @{ file = "pmu.html"; label = @{ vi = "Phun Xăm Thẩm Mỹ"; en = "Permanent Makeup" } },
    @{ file = "lashes.html"; label = @{ vi = "Nối Mi & Làm Đẹp Mắt"; en = "Lash Extensions & Eye Beauty" } },
    @{ file = "packages.html"; label = @{ vi = "Gói Combo Tiết Kiệm"; en = "Value Packages" } },
    @{ file = "waxing.html"; label = @{ vi = "Triệt Lông Wax"; en = "Waxing" } },
    @{ file = "laser-hair-removal.html"; label = @{ vi = "Triệt Lông Laser"; en = "Laser Hair Removal" } }
)

$servicesPath = "services"
$breadcrumbCssToAdd = @"
    
    <!-- Breadcrumb Styles -->
    <style>
        .breadcrumb {
            background: var(--color-body, #FFFAFB);
            padding: 1rem 0;
            border-bottom: 1px solid rgba(43, 44, 40, 0.1);
        }
        .breadcrumb-list {
            display: flex;
            align-items: center;
            flex-wrap: wrap;
            gap: 0.5rem;
            list-style: none;
            margin: 0;
            padding: 0;
        }
        .breadcrumb-item {
            display: flex;
            align-items: center;
            gap: 0.5rem;
        }
        .breadcrumb-link {
            display: inline-flex;
            align-items: center;
            gap: 0.25rem;
            font-family: 'Montserrat', sans-serif;
            font-size: 0.875rem;
            font-weight: 500;
            color: var(--color-ink, #2B2C28);
            text-decoration: none;
            transition: color 0.2s ease;
        }
        .breadcrumb-link:hover {
            color: var(--color-primary, #0ABAB5);
        }
        .breadcrumb-link .material-icons {
            font-size: 1.125rem;
        }
        .breadcrumb-separator {
            color: rgba(43, 44, 40, 0.4);
            font-size: 1rem;
        }
        .breadcrumb-current {
            font-family: 'Montserrat', sans-serif;
            font-size: 0.875rem;
            font-weight: 600;
            color: var(--color-primary, #0ABAB5);
        }
        @media (max-width: 768px) {
            .breadcrumb { padding: 0.75rem 0; }
            .breadcrumb-list { gap: 0.375rem; }
            .breadcrumb-link, .breadcrumb-current { font-size: 0.8125rem; }
            .breadcrumb-link .material-icons { font-size: 1rem; }
        }
    </style>
"@

$updated = 0
$failed = 0

foreach ($page in $categoryPages) {
    $filePath = Join-Path $servicesPath $page.file
    
    if (!(Test-Path $filePath)) {
        Write-Host "❌ File not found: $filePath" -ForegroundColor Red
        $failed++
        continue
    }
    
    Write-Host "Processing: $($page.file)..." -ForegroundColor Cyan
    
    try {
        $content = Get-Content $filePath -Raw -Encoding UTF8
        
        # Skip if already has breadcrumb component
        if ($content -match '<div id="breadcrumb"></div>') {
            Write-Host "   ⏭️  Already has breadcrumb component" -ForegroundColor Yellow
            continue
        }
        
        # 1. Replace hardcoded breadcrumb HTML with <div id="breadcrumb"></div>
        $oldBreadcrumbPattern = '(?s)<!-- Breadcrumb -->.*?</nav>'
        if ($content -match $oldBreadcrumbPattern) {
            $content = $content -replace $oldBreadcrumbPattern, '<!-- Breadcrumb -->`n        <div id="breadcrumb"></div>'
            Write-Host "   ✅ Replaced hardcoded breadcrumb HTML" -ForegroundColor Green
        } else {
            Write-Host "   ⚠️  Could not find breadcrumb HTML pattern" -ForegroundColor Yellow
        }
        
        # 2. Add breadcrumb CSS before Tailwind CDN
        if ($content -notmatch 'Breadcrumb Styles') {
            $content = $content -replace '(<!-- Tailwind CSS CDN -->)', "$breadcrumbCssToAdd`n`n`$1"
            Write-Host "   ✅ Added breadcrumb CSS" -ForegroundColor Green
        }
        
        # 3. Add initBreadcrumb function
        $labelJson = "{ vi: '$($page.label.vi)', en: '$($page.label.en)' }"
        
        $initBreadcrumbFunction = @"
            
            async function initBreadcrumb() {
                try {
                    // Load breadcrumb renderer
                    const { default: BreadcrumbRenderer } = await import('../assets/js/breadcrumb-renderer.js');
                    
                    // Get container
                    const container = document.getElementById('breadcrumb');
                    if (!container) return;
                    
                    // Inject breadcrumb HTML structure
                    container.innerHTML = `
                        <nav class="breadcrumb" role="navigation" aria-label="Breadcrumb">
                            <div class="container mx-auto px-6">
                                <ol class="breadcrumb-list" itemscope itemtype="https://schema.org/BreadcrumbList">
                                </ol>
                            </div>
                        </nav>
                    ``;
                    
                    // Create breadcrumb instance
                    const breadcrumb = new BreadcrumbRenderer({
                        containerId: 'breadcrumb',
                        items: [
                            { label: 'nav.home', href: '../home.html', icon: 'home' },
                            { label: 'nav.services', href: '../services.html' },
                            { label: $labelJson }
                        ]
                    });
                    
                    // Render breadcrumb
                    breadcrumb.render();
                } catch (error) {
                    console.error('Error initializing breadcrumb:', error);
                }
            }
"@
        
        if ($content -notmatch 'async function initBreadcrumb') {
            # Find initPage function and add initBreadcrumb before it
            $content = $content -replace '(async function initPage\(\))', "$initBreadcrumbFunction`n`$1"
            Write-Host "   ✅ Added initBreadcrumb function" -ForegroundColor Green
        }
        
        # 4. Call initBreadcrumb in initPage
        if ($content -match 'await loadAllComponents\(\);' -and $content -notmatch 'await initBreadcrumb\(\);') {
            $content = $content -replace '(await loadAllComponents\(\);)', "`$1`n                `n                // Initialize breadcrumb after i18n is loaded`n                await initBreadcrumb();"
            Write-Host "   ✅ Added initBreadcrumb call in initPage" -ForegroundColor Green
        }
        
        # Save file
        $content | Out-File -FilePath $filePath -Encoding UTF8 -NoNewline
        Write-Host "   ✅ Successfully updated $($page.file)" -ForegroundColor Green
        $updated++
        
    } catch {
        Write-Host "   ❌ Error: $_" -ForegroundColor Red
        $failed++
    }
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "Summary:" -ForegroundColor Cyan
Write-Host "  ✅ Updated: $updated files" -ForegroundColor Green
Write-Host "  ❌ Failed: $failed files" -ForegroundColor Red
Write-Host "========================================`n" -ForegroundColor Cyan
