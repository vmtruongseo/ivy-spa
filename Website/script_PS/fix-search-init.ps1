# Fix Global Search Init - Apply to all HTML pages
# PowerShell Script

$htmlFiles = @(
    "c:\Khach hang\IVY spa\Website\services.html",
    "c:\Khach hang\IVY spa\Website\pricing.html",
    "c:\Khach hang\IVY spa\Website\contact.html",
    "c:\Khach hang\IVY spa\Website\blog.html",
    "c:\Khach hang\IVY spa\Website\reviews.html",
    "c:\Khach hang\IVY spa\Website\faq.html",
    "c:\Khach hang\IVY spa\Website\promotions.html"
)

$oldPattern = @"
                if \(typeof initBookingModal === 'function'\) \{
                    initBookingModal\(\);
                \}
                
                // Quick contact dock auto-initializes via script
"@

$newPattern = @"
                if (typeof initBookingModal === 'function') {
                    initBookingModal();
                }
                
                if (typeof initIvySearch === 'function') {
                    initIvySearch();
                }
                
                // Quick contact dock auto-initializes via script
"@

foreach ($file in $htmlFiles) {
    if (Test-Path $file) {
        Write-Host "Updating: $file"
        $content = Get-Content $file -Raw -Encoding UTF8
        
        $updated = $content -replace [regex]::Escape($oldPattern.Trim()), $newPattern.Trim()
        
        if ($content -ne $updated) {
            Set-Content -Path $file -Value $updated -Encoding UTF8 -NoNewline
            Write-Host "  ✓ Updated" -ForegroundColor Green
        } else {
            Write-Host "  - No change needed" -ForegroundColor Yellow
        }
    } else {
        Write-Host "  ✗ File not found: $file" -ForegroundColor Red
    }
}

Write-Host "`nDone!" -ForegroundColor Cyan
