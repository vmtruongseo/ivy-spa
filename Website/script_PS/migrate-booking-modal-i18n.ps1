# PowerShell script to migrate booking-modal.js to use i18n system
# This replaces all hardcoded currentLanguage ternary operators with t() function calls

$filePath = "assets\js\booking-modal.js"
$content = Get-Content $filePath -Raw

# Define all replacements (pattern => replacement)
# Order matters - more specific patterns first to avoid conflicts
$replacements = [ordered]@{
    'currentLanguage === ''en'' \? ''Search Services'' : ''Tìm Kiếm Dịch Vụ''' = 't(''booking.searchServices'')'
    'currentLanguage === ''en'' \? ''Type to search services\.\.\.'' : ''Nhập tên dịch vụ\.\.\.''' = 't(''booking.searchPlaceholder'')'
    'currentLanguage === ''en'' \? ''You will receive a FREE Skin Analysis!'' : ''Bạn sẽ nhận được Phân Tích Da Miễn Phí!''' = 't(''booking.freeSkinAnalysis'')'
    'currentLanguage === ''en'' \? ''FREE'' : ''MIỄN PHÍ''' = 't(''booking.freeBadge'')'
    'currentLanguage === ''en'' \? ''No services found'' : ''Không tìm thấy dịch vụ nào''' = 't(''booking.noServicesFound'')'
    'currentLanguage === ''en'' \? ''Filter by Category'' : ''Lọc Theo Nhóm Dịch Vụ''' = 't(''booking.filterByCategory'')'
    'currentLanguage === ''en'' \? ''All Services'' : ''Tất Cả Dịch Vụ''' = 't(''booking.allServices'')'
    'currentLanguage === ''en'' \? ''Select Services'' : ''Chọn Dịch Vụ''' = 't(''booking.selectService'')'
    'currentLanguage === ''en'' \? ''Select one or more'' : ''Có thể chọn nhiều dịch vụ''' = 't(''booking.selectOneOrMore'')'
    'currentLanguage === ''en'' \? ''Selected Services'' : ''Dịch Vụ Đã Chọn''' = 't(''booking.selectedServices'')'
    'currentLanguage === ''en'' \? ''Booking Confirmation'' : ''Xác Nhận Thông Tin Đặt Lịch''' = 't(''booking.confirmation'')'
    'currentLanguage === ''en'' \? ''Total Duration:'' : ''Tổng Thời Gian:''' = 't(''booking.totalDuration'')'
    'currentLanguage === ''en'' \? ''Total Price:'' : ''Tổng Giá:''' = 't(''booking.totalPrice'')'
    'currentLanguage === ''en'' \? ''Location:'' : ''Chi Nhánh:''' = 't(''booking.location'')'
    '\$\{currentLanguage === ''en'' \? ''Services:'' : ''Dịch Vụ:''\}' = '${t(''booking.services'')}'
    'currentLanguage === ''en'' \? ''Clear all'' : ''Xóa tất cả''' = 't(''booking.clearAll'')'
    'currentLanguage === ''en'' \? ''Found'' : ''Tìm thấy''' = 't(''booking.found'')'
    'currentLanguage === ''en'' \? ''services'' : ''dịch vụ''' = 't(''booking.services'')'
    'currentLanguage === ''en'' \? ''min'' : ''phút''' = 't(''common.min'')'
}

# Apply each replacement
foreach ($pattern in $replacements.Keys) {
    $replacement = $replacements[$pattern]
    $content = $content -replace $pattern, $replacement
    Write-Host "Replaced: $pattern"
}

# Also need to update the uses of `currentLanguage` variable for getting language specific text
$content = $content -replace 'service\.name\[currentLanguage\]', 'service.name[getCurrentLanguage()]'
$content = $content -replace 'cat\.name\[currentLanguage\]', 'cat.name[getCurrentLanguage()]'
$content = $content -replace 'service\.priceNote\[currentLanguage\]', 'service.priceNote[getCurrentLanguage()]'

# Save the modified content
Set-Content -Path $filePath -Value $content -NoNewline

Write-Host "`n✅ Migration complete! Updated $filePath"
Write-Host "Please review the changes and test the booking modal."
