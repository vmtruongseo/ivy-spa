#Requires -Version 5.1
$ErrorActionPreference = 'Stop'
$OutputEncoding = [System.Text.Encoding]::UTF8
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

Write-Host "=== FIX SERVICE COMPONENTS INFINITE LOOP ===" -ForegroundColor Cyan
Write-Host ""

$componentFiles = @(
    "components/services/detail-hero.html",
    "components/services/detail-benefits.html",
    "components/services/detail-technology.html",
    "components/services/detail-faq.html",
    "components/services/detail-pricing.html",
    "components/services/detail-before-after.html",
    "components/services/related-services.html"
)

$fixed = 0
$skipped = 0

foreach ($filePath in $componentFiles) {
    if (-not (Test-Path $filePath)) {
        Write-Host "  [SKIP] $filePath - not found" -ForegroundColor Yellow
        $skipped++
        continue
    }
    
    try {
        $content = [System.IO.File]::ReadAllText($filePath, [System.Text.Encoding]::UTF8)
        
        # Check if already has retry logic
        if ($content -match 'maxRetries') {
            Write-Host "  [SKIP] $filePath - already has retry limit" -ForegroundColor Yellow
            $skipped++
            continue
        }
        
        # Pattern to find the infinite loop code
        $oldPattern = @'
    function init\w+\(\) \{
        if \(!window\.serviceData\) \{
            console\.warn\([^)]+\);
            setTimeout\(init\w+, 100\);
            return;
        }
        
        const data = window\.serviceData;
'@
        
        if ($content -match $oldPattern) {
            # Replace with retry-limited version
            $newContent = $content -replace `
                "(\s+)function (init\w+)\(\) \{\s+if \(!window\.serviceData\) \{\s+console\.warn\([^)]+\);\s+setTimeout\(\2, 100\);\s+return;\s+\}\s+const data = window\.serviceData;", `
                '$1let retryCount = 0;$1const maxRetries = 20; // Stop after 2 seconds$1$1function $2() {$1    if (!window.serviceData) {$1        retryCount++;$1        if (retryCount < maxRetries) {$1            setTimeout($2, 100);$1            return;$1        } else {$1            console.error(''$2: window.serviceData not available after retries. Component hidden.'');$1            return;$1        }$1    }$1    const data = window.serviceData;'
            
            # Write file
            $utf8NoBom = New-Object System.Text.UTF8Encoding $false
            [System.IO.File]::WriteAllText($filePath, $newContent, $utf8NoBom)
            
            Write-Host "  [OK] $filePath" -ForegroundColor Green
            $fixed++
        } else {
            Write-Host "  [SKIP] $filePath - pattern not matched" -ForegroundColor Yellow
            $skipped++
        }
    }
    catch {
        Write-Host "  [ERROR] $filePath - $($_.Exception.Message)" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "Fixed:   $fixed components" -ForegroundColor Green
Write-Host "Skipped: $skipped components" -ForegroundColor Yellow
Write-Host "============================================" -ForegroundColor Cyan
