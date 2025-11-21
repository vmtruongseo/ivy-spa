# IVY SPA - Deploy Font Fix to Server (PowerShell)

Write-Host "🚀 IVY SPA - Deploy Font Fix to Server" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

# Các files cần upload
$files = @(
    "Website\assets\fonts\FUTURA-VH\futura.css"
    "Website\assets\css\ivy-theme-variables.css"
    "Website\version2\design-system.html"
    "Website\version2\index.html"
    "Website\version2\design-analysis.html"
    "Website\version2\ui-component-inventory.html"
)

Write-Host "`n📦 Files to upload:" -ForegroundColor Yellow
foreach ($file in $files) {
    if (Test-Path $file) {
        Write-Host "  ✅ $file" -ForegroundColor Green
    } else {
        Write-Host "  ❌ $file (NOT FOUND)" -ForegroundColor Red
    }
}

Write-Host "`n⚠️  DEPLOYMENT CHECKLIST:" -ForegroundColor Yellow
Write-Host "1. Upload files via FTP/SFTP/cPanel File Manager"
Write-Host "2. Clear server cache (CloudFlare, WP Cache, etc.)"
Write-Host "3. Verify file on server:"
Write-Host "   https://your-domain.com/assets/fonts/FUTURA-VH/futura.css?v=2025-10-30"
Write-Host "4. Client-side: Ctrl + Shift + Delete (clear browser cache)"
Write-Host "5. Test: Ctrl + Shift + R (hard refresh)"

Write-Host "`n🔍 Server Cache Clearing:" -ForegroundColor Cyan
Write-Host "  - CloudFlare: Dashboard > Caching > Purge Everything"
Write-Host "  - WordPress: WP Admin > Cache Plugin > Clear All"
Write-Host "  - cPanel: File Manager > Select folder > More > Clear Cache"

Write-Host "`n📋 FTP Upload Example (WinSCP/FileZilla):" -ForegroundColor Cyan
Write-Host "  Host: ftp.yourdomain.com"
Write-Host "  Port: 21 (FTP) or 22 (SFTP)"
Write-Host "  Upload to: /public_html/ or /www/"

Write-Host "`n✅ After upload, test in browser DevTools:" -ForegroundColor Green
Write-Host "  F12 > Network > Filter 'futura.css' > Check Status 200 OK"
Write-Host "  F12 > Elements > Select body text > Computed > font-weight should be 400"

Write-Host "`n💡 If still showing weight 500:" -ForegroundColor Yellow
Write-Host "  1. Check server Last-Modified date of futura.css"
Write-Host "  2. Verify file content matches local version"
Write-Host "  3. Try incognito/private browsing mode"
Write-Host "  4. Change version number: ?v=2025-10-30-v2"
