# Fix i18n initialization order - load i18n BEFORE components

$oldCode = "            async function initPage() {`r`n                await loadAllComponents();`r`n                await loadScripts();`r`n                setTimeout(hideLoadingScreen, 300);`r`n            }";

$newCode = "            async function initPage() {`r`n                // Load i18n FIRST`r`n                await new Promise((resolve) => {`r`n                    const i18nScript = document.createElement('script');`r`n                    i18nScript.src = '../assets/js/i18n.js?v=2025-11-12';`r`n                    i18nScript.onload = resolve;`r`n                    i18nScript.onerror = resolve;`r`n                    document.body.appendChild(i18nScript);`r`n                });`r`n                if (window.i18n) {`r`n                    await Promise.race([`r`n                        window.i18n.loadTranslations('common'),`r`n                        new Promise(resolve => setTimeout(resolve, 1000))`r`n                    ]);`r`n                }`r`n                await loadAllComponents();`r`n                const remainingScripts = scripts.filter(src => !src.includes('i18n.js'));`r`n                await new Promise((resolve) => {`r`n                    let loadedCount = 0;`r`n                    remainingScripts.forEach(src => {`r`n                        const script = document.createElement('script');`r`n                        script.src = src;`r`n                        script.async = false;`r`n                        script.onload = () => { loadedCount++; if (loadedCount === remainingScripts.length) resolve(); };`r`n                        script.onerror = () => { loadedCount++; if (loadedCount === remainingScripts.length) resolve(); };`r`n                        document.body.appendChild(script);`r`n                    });`r`n                    if (remainingScripts.length === 0) resolve();`r`n                });`r`n                setTimeout(hideLoadingScreen, 300);`r`n            }";

$files = Get-ChildItem ".\services\*.html" -Exclude "_*";
$count = 0;

foreach ($file in $files) {
    $content = Get-Content $file.FullName -Raw -Encoding UTF8;
    if ($content -like "*await loadAllComponents();*await loadScripts();*") {
        $content = $content.Replace($oldCode, $newCode);
        Set-Content $file.FullName -Value $content -Encoding UTF8 -NoNewline;
        $count++;
        Write-Host "Updated: $($file.Name)";
    }
}

Write-Host "`nTotal updated: $count files" -ForegroundColor Green;
