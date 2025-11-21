# ============================================
# Add Complete Script to Service Category Pages
# ============================================
$OutputEncoding = [System.Text.Encoding]::UTF8
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

Write-Host "`n================================================" -ForegroundColor Cyan
Write-Host "Add Component Loader + Breadcrumb to Categories" -ForegroundColor Cyan
Write-Host "================================================`n" -ForegroundColor Cyan

$categories = @{
    "services/massage.html" = @{ vi = "Massage"; en = "Massage"; id = "massage" }
    "services/lashes.html" = @{ vi = "Nối Mi"; en = "Eyelash Extensions"; id = "lashes" }
    "services/pmu.html" = @{ vi = "Phun Xăm Thẩm Mỹ"; en = "Permanent Makeup"; id = "pmu" }
    "services/laser-hair-removal.html" = @{ vi = "Triệt Lông Laser"; en = "Laser Hair Removal"; id = "laser-hair-removal" }
    "services/waxing.html" = @{ vi = "Waxing"; en = "Waxing"; id = "waxing" }
    "services/packages.html" = @{ vi = "Gói Dịch Vụ"; en = "Service Packages"; id = "packages" }
    "services/body-treatment.html" = @{ vi = "Chăm Sóc Body"; en = "Body Treatment"; id = "body-treatment" }
    "services/head-spa.html" = @{ vi = "Head Spa"; en = "Head Spa"; id = "head-spa" }
    "services/advanced-treatment.html" = @{ vi = "Điều Trị Nâng Cao"; en = "Advanced Treatment"; id = "advanced-treatment" }
    "services/medical-treatment.html" = @{ vi = "Điều Trị Y Khoa"; en = "Medical Treatment"; id = "medical-treatment" }
    "services/anti-aging.html" = @{ vi = "Chống Lão Hóa"; en = "Anti-Aging"; id = "anti-aging" }
}

$fixedCount = 0

foreach ($file in $categories.Keys) {
    if (-not (Test-Path $file)) {
        Write-Host "   [!] Not found: $file" -ForegroundColor Red
        continue
    }
    
    $content = Get-Content $file -Raw -Encoding UTF8
    $info = $categories[$file]
    $fileName = Split-Path $file -Leaf
    
    # Check if already has script
    if ($content -match '<script>\s*\(function\(\)') {
        Write-Host "   [SKIP] $fileName - Already has script" -ForegroundColor Green
        continue
    }
    
    # Build the complete script block
    $scriptBlock = @"

    <!-- Component Loader Script -->
    <script>
        (function() {
            'use strict';
            
            const components = [
                { id: 'globalHeader', path: '../components/global-header-center.html' },
                { id: 'globalSearchPanel', path: '../components/global-search-panel.html' },
                { id: 'categoryHero', path: '../components/services/category-hero.html' },
                { id: 'serviceListing', path: '../components/services/category-services-grid-dynamic.html' },
                { id: 'relatedServices', path: '../components/services/related-categories.html' },
                { id: 'bookingCta', path: '../components/services/category-booking-cta.html' },
                { id: 'prefooterCta', path: '../components/prefooter-cta.html' },
                { id: 'footer', path: '../components/footer.html' },
                { id: 'quickContactDock', path: '../components/quick-contact-dock.html' },
                { id: 'bookingModal', path: '../components/booking-modal.html' }
            ];

            function loadComponent(component) {
                return fetch(component.path)
                    .then(response => response.text())
                    .then(html => {
                        const container = document.getElementById(component.id);
                        if (container) {
                            container.innerHTML = html;
                            const scripts = container.querySelectorAll('script');
                            scripts.forEach(script => {
                                const newScript = document.createElement('script');
                                if (script.src) {
                                    newScript.src = script.src;
                                } else {
                                    newScript.textContent = script.textContent;
                                }
                                document.body.appendChild(newScript);
                            });
                        }
                    })
                    .catch(error => console.error(``Error loading `${component.id}`:``, error));
            }

            Promise.all(components.map(loadComponent))
                .then(() => {
                    // Initialize breadcrumb
                    initBreadcrumb();
                    
                    // Re-initialize components
                    if (typeof initBookingModal === 'function') {
                        initBookingModal();
                    }
                });

            // Initialize breadcrumb
            async function initBreadcrumb() {
                try {
                    const { default: BreadcrumbRenderer } = await import('../assets/js/breadcrumb-renderer.js');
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
                            { label: 'nav.home', href: '../home.html', icon: 'home' },
                            { label: 'nav.services', href: '../services.html' },
                            { label: { vi: '$($info.vi)', en: '$($info.en)' } }
                        ]
                    });
                    
                    breadcrumb.render();
                } catch (error) {
                    console.error('Error initializing breadcrumb:', error);
                }
            }

            // Load external scripts
            const scripts = [
                '../assets/js/i18n.js',
                '../assets/js/global-header.js',
                '../assets/js/global-search.js',
                '../assets/js/booking-modal.js',
                '../assets/js/quick-contact-dock.js'
            ];

            scripts.forEach(src => {
                const script = document.createElement('script');
                script.src = src;
                script.defer = true;
                document.body.appendChild(script);
            });
        })();
    </script>
"@
    
    # Replace the comment section with script
    $content = $content -replace '    <!-- Component Loader Script -->\s*<!-- Central Script Manager - Manages all scripts/components -->', $scriptBlock
    
    # Save file
    $utf8NoBom = New-Object System.Text.UTF8Encoding $false
    [System.IO.File]::WriteAllText((Resolve-Path $file).Path, $content, $utf8NoBom)
    
    Write-Host "   [+] $fileName - Added complete script" -ForegroundColor Green
    $fixedCount++
}

Write-Host "`n================================================" -ForegroundColor Cyan
Write-Host "Fixed: $fixedCount category pages" -ForegroundColor Green
Write-Host "================================================`n" -ForegroundColor Cyan
