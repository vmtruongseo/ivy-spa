# ==================================================
# Add Breadcrumb to Service Detail Pages
# Using services.json for category mapping
# ==================================================
$OutputEncoding = [System.Text.Encoding]::UTF8
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

Write-Host "`n==================================================" -ForegroundColor Cyan
Write-Host "Add Breadcrumb to Service Detail Pages" -ForegroundColor Cyan
Write-Host "==================================================`n" -ForegroundColor Cyan

# Load services.json
$servicesJson = Get-Content "assets/data/services.json" -Raw -Encoding UTF8 | ConvertFrom-Json

# Build category lookup
$categoryMap = @{}
foreach ($category in $servicesJson.categories) {
    $categoryMap[$category.id] = @{
        nameVi = $category.name.vi
        nameEn = $category.name.en
    }
}

# Build service lookup (slug -> category)
$serviceMap = @{}
foreach ($service in $servicesJson.services) {
    if ($service.slug) {
        $serviceMap[$service.slug] = @{
            categoryId = $service.categoryId
            nameVi = $service.name.vi
            nameEn = $service.name.en
        }
    }
    # Also map by id if no slug
    if ($service.id -and -not $service.slug) {
        $serviceMap[$service.id] = @{
            categoryId = $service.categoryId
            nameVi = $service.name.vi
            nameEn = $service.name.en
        }
    }
}

Write-Host "Loaded $($categoryMap.Count) categories and $($serviceMap.Count) services from JSON`n" -ForegroundColor Cyan

# Get all service detail HTML files (exclude category pages)
$categoryPages = @('facial.html', 'massage.html', 'lashes.html', 'pmu.html', 
                   'laser-hair-removal.html', 'waxing.html', 'packages.html', 
                   'body-treatment.html', 'head-spa.html', 'advanced-treatment.html',
                   'medical-treatment.html', 'anti-aging.html', '.html')

$serviceFiles = Get-ChildItem "services/*.html" | Where-Object { 
    $_.Name -notin $categoryPages
}

Write-Host "Found $($serviceFiles.Count) service detail files to process`n" -ForegroundColor Yellow

$fixedCount = 0
$skippedCount = 0
$notFoundCount = 0

foreach ($file in $serviceFiles) {
    $fileName = $file.Name
    $slug = [System.IO.Path]::GetFileNameWithoutExtension($fileName)
    
    # Check if service exists in JSON
    if (-not $serviceMap.ContainsKey($slug)) {
        Write-Host "   [!] $fileName - Not found in services.json" -ForegroundColor Red
        $notFoundCount++
        continue
    }
    
    $serviceInfo = $serviceMap[$slug]
    $categoryInfo = $categoryMap[$serviceInfo.categoryId]
    
    if (-not $categoryInfo) {
        Write-Host "   [!] $fileName - Category '$($serviceInfo.categoryId)' not found" -ForegroundColor Red
        $notFoundCount++
        continue
    }
    
    $content = Get-Content $file.FullName -Raw -Encoding UTF8
    
    # Check if already has script
    if ($content -match 'async function initBreadcrumb\(\)') {
        Write-Host "   [SKIP] $fileName - Already has breadcrumb function" -ForegroundColor Green
        $skippedCount++
        continue
    }
    
    # Build breadcrumb script
    $categorySlug = $serviceInfo.categoryId
    $scriptBlock = @"

    <!-- Component Loader Script -->
    <script>
        (function() {
            'use strict';
            
            const components = [
                { id: 'globalHeader', path: '../components/global-header-center.html' },
                { id: 'globalSearchPanel', path: '../components/global-search-panel.html' },
                { id: 'serviceHero', path: '../components/services/detail-hero.html' },
                { id: 'serviceOverview', path: '../components/services/detail-overview.html' },
                { id: 'serviceBenefits', path: '../components/services/detail-benefits.html' },
                { id: 'serviceProcess', path: '../components/services/service-process.html' },
                { id: 'beforeAfter', path: '../components/services/detail-before-after.html' },
                { id: 'serviceTechnology', path: '../components/services/detail-technology.html' },
                { id: 'serviceFaq', path: '../components/services/detail-faq.html' },
                { id: 'servicePricing', path: '../components/services/detail-pricing.html' },
                { id: 'customerReviews', path: '../components/services/detail-reviews.html' },
                { id: 'relatedServices', path: '../components/services/related-services.html' },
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
                            { label: { vi: '$($categoryInfo.nameVi)', en: '$($categoryInfo.nameEn)' }, href: '$categorySlug.html' },
                            { label: { vi: '$($serviceInfo.nameVi)', en: '$($serviceInfo.nameEn)' } }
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
    if ($content -match '<!-- Component Loader Script -->') {
        $content = $content -replace '    <!-- Component Loader Script -->\s*<!-- Central Script Manager - Manages all scripts/components -->', $scriptBlock
        
        # Save file
        $utf8NoBom = New-Object System.Text.UTF8Encoding $false
        [System.IO.File]::WriteAllText($file.FullName, $content, $utf8NoBom)
        
        Write-Host "   [+] $fileName - Added breadcrumb (Category: $($categoryInfo.nameEn))" -ForegroundColor Green
        $fixedCount++
    } else {
        Write-Host "   [!] $fileName - Could not find insertion point" -ForegroundColor Yellow
        $skippedCount++
    }
}

Write-Host "`n==================================================" -ForegroundColor Cyan
Write-Host "Fixed: $fixedCount files" -ForegroundColor Green
Write-Host "Skipped: $skippedCount files" -ForegroundColor Gray
Write-Host "Not found in JSON: $notFoundCount files" -ForegroundColor Yellow
Write-Host "==================================================`n" -ForegroundColor Cyan
