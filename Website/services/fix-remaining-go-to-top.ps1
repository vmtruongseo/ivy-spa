# Fix remaining service pages that have div but missing component loader
# These pages don't use standard component loader pattern

$pagesNeedFix = @(
    'armpit-treatment.html',
    'arms-folliculitis.html',
    'belly-contouring.html',
    'body-whitening-scrub.html',
    'brows-correction.html',
    'classic-lash.html',
    'eyeliner-bottom.html',
    'eyeliner-top.html',
    'giam-mo.html',
    'golden-time-24k.html',
    'ipl-sac-to.html',
    'laser-brow-removal.html',
    'laser-pico.html',
    'lash-lift.html',
    'lash-tint.html',
    'lip-tattoo.html',
    'massage-body.html',
    'massage-mat.html',
    'mega-volume-lash.html',
    'nano-diamond-silk.html',
    'ombre-brows.html',
    'phun-may-ombre.html',
    'pick-me-up.html',
    'refill-classic.html',
    'refill-mega-volume.html',
    'refill-volume.html',
    'rf-cang-da.html',
    'salmon-pdrn.html',
    'tam-trang.html',
    'triet-long.html',
    'volume-lash.html',
    'whitening-treatment.html',
    'xoa-xam-cu.html'
)

$servicesDir = "c:\Khach hang\IVY spa\Website\services"
$updated = 0
$failed = 0

$scriptToAdd = @'

    <!-- Load Go To Top Component -->
    <script>
    (function() {
        fetch('../components/go-to-top.html')
            .then(response => response.text())
            .then(html => {
                const container = document.getElementById('goToTop');
                if (container) {
                    container.innerHTML = html;
                    const scripts = container.querySelectorAll('script');
                    scripts.forEach(script => {
                        const newScript = document.createElement('script');
                        newScript.textContent = script.textContent;
                        document.body.appendChild(newScript);
                    });
                }
            })
            .catch(error => console.error('Error loading go-to-top:', error));
    })();
    </script>
'@

foreach ($page in $pagesNeedFix) {
    $filePath = Join-Path $servicesDir $page
    
    if (-not (Test-Path $filePath)) {
        Write-Host "NOT FOUND: $page" -ForegroundColor Red
        $failed++
        continue
    }
    
    $content = Get-Content $filePath -Raw -Encoding UTF8
    
    # Check if already has the script
    if ($content -match "Load Go To Top Component") {
        Write-Host "SKIP: $page (already has loader)" -ForegroundColor Yellow
        continue
    }
    
    # Find div and add script before it
    $pattern = '    <div id="goToTop"></div>'
    
    if ($content.Contains($pattern)) {
        $replacement = $scriptToAdd + [Environment]::NewLine + $pattern
        $content = $content.Replace($pattern, $replacement)
        $content | Set-Content $filePath -Encoding UTF8 -NoNewline
        Write-Host "Updated: $page" -ForegroundColor Green
        $updated++
    } else {
        Write-Host "DIV NOT FOUND: $page" -ForegroundColor Red
        $failed++
    }
}

Write-Host ""
Write-Host "=============== SUMMARY ===============" -ForegroundColor Cyan
Write-Host "Total pages: $($pagesNeedFix.Count)" -ForegroundColor White
Write-Host "Updated: $updated" -ForegroundColor Green
Write-Host "Failed: $failed" -ForegroundColor Red
Write-Host "=======================================" -ForegroundColor Cyan
