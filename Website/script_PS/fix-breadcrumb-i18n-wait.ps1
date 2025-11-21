#Requires -Version 5.1
$ErrorActionPreference = 'Stop'
$OutputEncoding = [System.Text.Encoding]::UTF8
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

Write-Host "=== FIX BREADCRUMB I18N INITIALIZATION ===" -ForegroundColor Cyan
Write-Host ""

$pages = @(
    "about.html",
    "promotions.html",
    "videos.html"
)

$fixed = 0
$errors = 0

foreach ($fileName in $pages) {
    $filePath = Join-Path $PSScriptRoot $fileName
    
    if (-not (Test-Path $filePath)) {
        Write-Host "  [ERROR] $fileName - not found" -ForegroundColor Red
        $errors++
        continue
    }
    
    try {
        $content = [System.IO.File]::ReadAllText($filePath, [System.Text.Encoding]::UTF8)
        
        # Check if already has the wait for i18n logic
        if ($content -match 'waitForI18n') {
            Write-Host "  [SKIP] $fileName - already has i18n wait logic" -ForegroundColor Yellow
            continue
        }
        
        # Pattern: Find initBreadcrumb function and wrap it with i18n wait
        $oldPattern = '(async function initBreadcrumb\(\) \{\s+try \{\s+const \{ default: BreadcrumbRenderer \} = await import)'
        
        if ($content -match $oldPattern) {
            $newContent = $content -replace $oldPattern, @'
async function initBreadcrumb() {
        // Wait for i18n to be ready
        await waitForI18n();
        
        try {
            const { default: BreadcrumbRenderer } = await import
'@
            
            # Also need to add the waitForI18n helper function
            $helperPattern = '(\s+)(async function initBreadcrumb)'
            $helper = @'
$1// Helper: Wait for i18n to initialize
$1async function waitForI18n(maxWait = 2000) {
$1    const startTime = Date.now();
$1    while (!window.i18n || typeof window.i18n.t !== 'function') {
$1        if (Date.now() - startTime > maxWait) {
$1            console.warn('i18n not ready after ${maxWait}ms, proceeding anyway');
$1            break;
$1        }
$1        await new Promise(resolve => setTimeout(resolve, 50));
$1    }
$1}
$1
$1$2
'@
            
            $newContent = $newContent -replace $helperPattern, $helper
            
            # Write file
            $utf8NoBom = New-Object System.Text.UTF8Encoding $false
            [System.IO.File]::WriteAllText($filePath, $newContent, $utf8NoBom)
            
            Write-Host "  [OK] $fileName" -ForegroundColor Green
            $fixed++
        } else {
            Write-Host "  [ERROR] $fileName - pattern not matched" -ForegroundColor Red
            $errors++
        }
    }
    catch {
        Write-Host "  [ERROR] $fileName - $($_.Exception.Message)" -ForegroundColor Red
        $errors++
    }
}

Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "Fixed:   $fixed files" -ForegroundColor Green
Write-Host "Errors:  $errors files" -ForegroundColor $(if ($errors -gt 0) { 'Red' } else { 'Gray' })
Write-Host "============================================" -ForegroundColor Cyan
