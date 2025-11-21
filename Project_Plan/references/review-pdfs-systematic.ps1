# PDF Systematic Review Helper
# Opens PDFs one by one for analysis with keyboard navigation

param(
    [string]$SourcePath = "c:\Khach hang\IVY spa\ideas\ref\WEBAPP - Management",
    [int]$StartFrom = 1
)

$pdfFiles = Get-ChildItem "$SourcePath\*.pdf" | Sort-Object LastWriteTime
$totalFiles = $pdfFiles.Count

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "PDF Systematic Review Tool" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Total PDFs: $totalFiles" -ForegroundColor Green
Write-Host "Starting from: #$StartFrom" -ForegroundColor Yellow
Write-Host ""
Write-Host "INSTRUCTIONS:" -ForegroundColor Cyan
Write-Host "1. Each PDF will open in your default PDF viewer"
Write-Host "2. Review the screenshot and take notes"
Write-Host "3. Press Enter to open the next PDF"
Write-Host "4. Press Q to quit"
Write-Host ""
Write-Host "TIP: Use the WEBAPP-SCREENSHOT-REVIEW-GUIDE.md for reference!" -ForegroundColor Yellow
Write-Host ""

$currentIndex = $StartFrom

while ($currentIndex -le $totalFiles) {
    $currentPdf = $pdfFiles[$currentIndex - 1]
    
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host "PDF #$currentIndex of $totalFiles" -ForegroundColor Green
    Write-Host "File: $($currentPdf.Name)" -ForegroundColor Yellow
    Write-Host "Size: $([math]::Round($currentPdf.Length / 1MB, 2)) MB" -ForegroundColor Gray
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host ""
    
    # Open PDF
    Start-Process $currentPdf.FullName
    
    Write-Host "Opening PDF..." -ForegroundColor Gray
    Write-Host ""
    Write-Host "What to look for:" -ForegroundColor Cyan
    Write-Host "  • Screen title (Vietnamese + English)" -ForegroundColor White
    Write-Host "  • Category (Booking/POS/CRM/Inventory/Staff/Reports/etc.)" -ForegroundColor White
    Write-Host "  • UI components (table/form/chart/calendar/modal)" -ForegroundColor White
    Write-Host "  • Actions available (buttons, dropdowns)" -ForegroundColor White
    Write-Host "  • Data fields visible (column headers, form labels)" -ForegroundColor White
    Write-Host ""
    Write-Host "Press ENTER for next PDF, or Q to quit:" -ForegroundColor Yellow -NoNewline
    
    $input = Read-Host
    
    if ($input -eq 'q' -or $input -eq 'Q') {
        Write-Host ""
        Write-Host "Review stopped at PDF #$currentIndex" -ForegroundColor Yellow
        Write-Host "To resume, run: .\review-pdfs-systematic.ps1 -StartFrom $($currentIndex + 1)" -ForegroundColor Gray
        break
    }
    
    $currentIndex++
}

if ($currentIndex -gt $totalFiles) {
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Green
    Write-Host "ðŸŽ‰ All PDFs Reviewed!" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Green
    Write-Host ""
    Write-Host "Next steps:" -ForegroundColor Cyan
    Write-Host "1. Fill in the WEBAPP-REFERENCE-ANALYSIS.md template"
    Write-Host "2. Count total features identified"
    Write-Host "3. Create wireframes for IVY Spa based on patterns"
    Write-Host ""
}
