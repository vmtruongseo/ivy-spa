# Migrate pages from hardcoded breadcrumb to component-based
# Pattern: Remove innerHTML injection, add breadcrumb component to loadComponent list

$pages = @(
    @{
        file = "Website/contact.html"
        breadcrumbItems = "{ label: 'nav.home', href: 'home.html', icon: 'home' }, { label: { vi: 'Liên Hệ', en: 'Contact' } }"
    },
    @{
        file = "Website/reviews.html"
        breadcrumbItems = "{ label: 'nav.home', href: 'home.html', icon: 'home' }, { label: { vi: 'Đánh Giá', en: 'Reviews' } }"
    },
    @{
        file = "Website/services.html"
        breadcrumbItems = "{ label: 'nav.home', href: 'home.html', icon: 'home' }, { label: 'nav.services' }"
    },
    @{
        file = "Website/faq.html"
        breadcrumbItems = "{ label: 'nav.home', href: 'home.html', icon: 'home' }, { label: { vi: 'Câu Hỏi Thường Gặp', en: 'FAQ' } }"
    },
    @{
        file = "Website/pricing.html"
        breadcrumbItems = "{ label: 'nav.home', href: 'home.html', icon: 'home' }, { label: { vi: 'Bảng Giá', en: 'Pricing' } }"
    },
    @{
        file = "Website/locations.html"
        breadcrumbItems = "{ label: 'nav.home', href: 'home.html', icon: 'home' }, { label: { vi: 'Địa Điểm', en: 'Locations' } }"
    },
    @{
        file = "Website/promotions.html"
        breadcrumbItems = "{ label: 'nav.home', href: 'home.html', icon: 'home' }, { label: { vi: 'Ưu Đãi', en: 'Promotions' } }"
    },
    @{
        file = "Website/blog.html"
        breadcrumbItems = "{ label: 'nav.home', href: 'home.html', icon: 'home' }, { label: { vi: 'Blog', en: 'Blog' } }"
    },
    @{
        file = "Website/blog-detail.html"
        breadcrumbItems = "{ label: 'nav.home', href: 'home.html', icon: 'home' }, { label: { vi: 'Blog', en: 'Blog' }, href: 'blog.html' }, { label: { vi: 'Chi Tiết', en: 'Detail' } }"
    },
    @{
        file = "Website/beauty-journeys.html"
        breadcrumbItems = "{ label: 'nav.home', href: 'home.html', icon: 'home' }, { label: { vi: 'Hành Trình Làm Đẹp', en: 'Beauty Journeys' } }"
    }
)

Write-Host "🔄 Migrating breadcrumb implementations to component-based..." -ForegroundColor Cyan

foreach ($page in $pages) {
    Write-Host "`n📄 Processing: $($page.file)" -ForegroundColor Yellow
    
    $content = Get-Content $page.file -Raw -Encoding UTF8
    
    # Step 1: Add breadcrumb component to loadComponent Promise.all
    # Find the Promise.all pattern
    if ($content -match "(Promise\.all\(\[[\s\S]*?)\]\)\.then") {
        $loadComponentBlock = $matches[1]
        
        # Check if breadcrumb already added
        if ($loadComponentBlock -notmatch "breadcrumb") {
            $newBlock = $loadComponentBlock + ",`n      loadComponent('breadcrumb', 'components/breadcrumb.html')"
            $content = $content -replace [regex]::Escape($loadComponentBlock), $newBlock
            Write-Host "  ✅ Added breadcrumb component to loadComponent list" -ForegroundColor Green
        } else {
            Write-Host "  ℹ️  Breadcrumb component already in list" -ForegroundColor Gray
        }
    }
    
    # Step 2: Replace initBreadcrumb function with component-based init
    $oldInitFunction = @"
    // Initialize breadcrumb
    async function initBreadcrumb() {
      try {
        const { default: BreadcrumbRenderer } = await import('./assets/js/breadcrumb-renderer.js');
        const container = document.getElementById('breadcrumb');
        if (!container) return;
        
        container.innerHTML = ``
          <nav class="breadcrumb" role="navigation" aria-label="Breadcrumb" style="margin-top: 140px; background: #FFFAFB; padding: 1rem 0; border-bottom: 1px solid rgba(43, 44, 40, 0.1);">
            <div class="container mx-auto px-6">
              <ol class="breadcrumb-list" itemscope itemtype="https://schema.org/BreadcrumbList">
              </ol>
            </div>
          </nav>
        ``;
        
        const breadcrumb = new BreadcrumbRenderer({
          containerId: 'breadcrumb',
          items: [
            $($page.breadcrumbItems)
          ]
        });
        
        breadcrumb.render();
      } catch (error) {
        console.error('Error initializing breadcrumb:', error);
      }
    }
"@

    $newInitFunction = @"
    // Initialize breadcrumb after component loaded
    async function initBreadcrumb() {
      try {
        const { default: BreadcrumbRenderer } = await import('./assets/js/breadcrumb-renderer.js');
        const breadcrumb = new BreadcrumbRenderer({
          containerId: 'breadcrumb',
          items: [
            $($page.breadcrumbItems)
          ]
        });
        breadcrumb.render();
        
        // Re-render when i18n ready
        window.addEventListener('i18nReady', () => breadcrumb.render());
      } catch (error) {
        console.error('Error initializing breadcrumb:', error);
      }
    }
"@

    # Match the function more flexibly (handle variations in whitespace)
    $pattern = "(?s)// Initialize breadcrumb\s*async function initBreadcrumb\(\).*?catch.*?{.*?console\.error.*?}.*?}"
    
    if ($content -match $pattern) {
        $content = $content -replace $pattern, $newInitFunction
        Write-Host "  ✅ Replaced hardcoded initBreadcrumb with component-based version" -ForegroundColor Green
    } else {
        Write-Host "  ⚠️  Could not find initBreadcrumb function pattern" -ForegroundColor Yellow
    }
    
    # Save file
    $content | Set-Content $page.file -Encoding UTF8 -NoNewline
    Write-Host "  💾 Saved: $($page.file)" -ForegroundColor Green
}

Write-Host "`n✅ Migration complete!" -ForegroundColor Green
Write-Host "📋 Next steps:" -ForegroundColor Cyan
Write-Host "  1. Check category.html, service-detail.html, beauty-journey-detail.html (static HTML)" -ForegroundColor White
Write-Host "  2. Test all pages to verify breadcrumb displays correctly" -ForegroundColor White
