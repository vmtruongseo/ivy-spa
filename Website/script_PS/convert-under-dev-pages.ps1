# Script chuyển đổi các trang "Đang Phát Triển" sang Service Detail Template
# Copilot AI Assistant - Nov 12, 2025

$ErrorActionPreference = "Continue"
$basePath = "c:/Khach hang/IVY spa/Website"
$templatePath = "$basePath/services/_service-detail-template.html"

# Danh sách các trang cần chuyển đổi
$underDevPages = @(
    "body-care",
    "cham-soc-lao-hoa",
    "cham-soc-mun",
    "cham-soc-toan-than",
    "duong-mi",
    "facial-care",
    "giam-mo",
    "ipl-sac-to",
    "laser-pico",
    "lash-extensions",
    "massage-body",
    "massage-mat",
    "massage-thai",
    "nhuom-mi",
    "noi-mi-3d",
    "noi-mi-4d",
    "noi-mi-5d",
    "noi-mi-classic",
    "noi-mi-hybrid",
    "noi-mi-volume",
    "oxy-led",
    "phun-may-6d",
    "phun-may-nano",
    "phun-mi-digital",
    "phun-moi-collagen",
    "skin-treatment",
    "tam-trang",
    "triet-long",
    "xoa-xam-cu"
)

# Kiểm tra template tồn tại
if (!(Test-Path $templatePath)) {
    Write-Host "❌ ERROR: Template not found at $templatePath" -ForegroundColor Red
    exit 1
}

# Đọc template
$templateContent = Get-Content $templatePath -Raw -Encoding UTF8

Write-Host "`n🔄 Converting 'Under Development' pages to Service Detail Template..." -ForegroundColor Cyan
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray

$converted = 0
$skipped = 0
$errors = 0

foreach ($slug in $underDevPages) {
    $filePath = "$basePath/services/$slug.html"
    
    if (!(Test-Path $filePath)) {
        Write-Host "  ⚠️  Skip: $slug.html (file not found)" -ForegroundColor Yellow
        $skipped++
        continue
    }
    
    # Đọc nội dung hiện tại
    $currentContent = Get-Content $filePath -Raw -Encoding UTF8
    
    # Kiểm tra xem có phải là trang "Đang Phát Triển" không
    if ($currentContent -notmatch "Đang Phát Triển") {
        Write-Host "  ⏭️  Skip: $slug.html (already converted)" -ForegroundColor Gray
        $skipped++
        continue
    }
    
    try {
        # Tạo nội dung mới từ template
        $newContent = $templateContent -replace '__SERVICE_SLUG__', $slug
        
        # Ghi file mới
        Set-Content -Path $filePath -Value $newContent -Encoding UTF8 -NoNewline
        
        Write-Host "  ✅ Converted: $slug.html" -ForegroundColor Green
        $converted++
    }
    catch {
        Write-Host "  ❌ ERROR: $slug.html - $($_.Exception.Message)" -ForegroundColor Red
        $errors++
    }
}

Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray
Write-Host "`n📊 Summary:" -ForegroundColor Cyan
Write-Host "  ✅ Converted: $converted files" -ForegroundColor Green
Write-Host "  ⏭️  Skipped:   $skipped files" -ForegroundColor Yellow
Write-Host "  ❌ Errors:    $errors files" -ForegroundColor Red
Write-Host "  📁 Total:     $($underDevPages.Count) files" -ForegroundColor White
Write-Host ""

if ($converted -gt 0) {
    Write-Host "Successfully converted $converted pages to Service Detail Template!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Next Steps:" -ForegroundColor Cyan
    Write-Host "  1. Restart server: npx http-server -p 8001 --cors" -ForegroundColor White
    Write-Host "  2. Test pages:    http://localhost:8001/services/<slug>.html" -ForegroundColor White
    Write-Host "  3. Verify data loads correctly from services.json" -ForegroundColor White
    Write-Host ""
}
