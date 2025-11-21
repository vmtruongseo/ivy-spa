# Fix i18n initialization order in all service detail pages
# Load i18n BEFORE components so data-i18n attributes work immediately

$newInitCode = @"
            async function initPage() {
                // CRITICAL: Load i18n FIRST, then components
                // This ensures data-i18n attributes are translated when components render
                
                // 1. Load i18n.js
                await new Promise((resolve) => {
                    const i18nScript = document.createElement('script');
                    i18nScript.src = '../assets/js/i18n.js?v=2025-11-12';
                    i18nScript.onload = resolve;
                    i18nScript.onerror = resolve; // Continue even if fails
                    document.body.appendChild(i18nScript);
                });
                
                // 2. Wait for i18n to initialize (max 1 second)
                if (window.i18n) {
                    await Promise.race([
                        window.i18n.loadTranslations('common'),
                        new Promise(resolve => setTimeout(resolve, 1000))
                    ]);
                }
                
                // 3. Now load components (they will be translated immediately)
                await loadAllComponents();
                
                // 4. Load remaining scripts (except i18n.js which is already loaded)
                const remainingScripts = scripts.filter(src => !src.includes('i18n.js'));
                await new Promise((resolve) => {
                    let loadedCount = 0;
                    remainingScripts.forEach(src => {
                        const script = document.createElement('script');
                        script.src = src;
                        script.async = false;
                        script.onload = () => {
                            loadedCount++;
                            if (loadedCount === remainingScripts.length) resolve();
                        };
                        script.onerror = () => {
                            loadedCount++;
                            if (loadedCount === remainingScripts.length) resolve();
                        };
                        document.body.appendChild(script);
                    });
                    if (remainingScripts.length === 0) resolve();
                });
                
                setTimeout(hideLoadingScreen, 300);
            }
            
            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', initPage);
            } else {
                initPage();
            }
"@

$oldInitCode = @"
            async function initPage() {
                await loadAllComponents();
                await loadScripts();
                setTimeout(hideLoadingScreen, 300);
            }
            
            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', initPage);
            } else {
                initPage();
            }
"@

$serviceFiles = Get-ChildItem -Path ".\services\*.html" -Exclude "_*"

$updatedCount = 0
$errorCount = 0

foreach ($file in $serviceFiles) {
    try {
        $content = Get-Content $file.FullName -Raw -Encoding UTF8
        
        if ($content -match [regex]::Escape($oldInitCode)) {
            $content = $content -replace [regex]::Escape($oldInitCode), $newInitCode
            Set-Content -Path $file.FullName -Value $content -Encoding UTF8 -NoNewline
            $updatedCount++
            Write-Host "✓ Updated: $($file.Name)" -ForegroundColor Green
        } else {
            Write-Host "⊘ Skipped (pattern not found): $($file.Name)" -ForegroundColor Yellow
        }
    } catch {
        $errorCount++
        Write-Host "✗ Error in $($file.Name): $_" -ForegroundColor Red
    }
}

Write-Host "`n=== Summary ===" -ForegroundColor Cyan
Write-Host "Updated: $updatedCount files" -ForegroundColor Green
if ($errorCount -gt 0) {
    Write-Host "Errors: $errorCount files" -ForegroundColor Red
} else {
    Write-Host "Errors: $errorCount files" -ForegroundColor Gray
}
