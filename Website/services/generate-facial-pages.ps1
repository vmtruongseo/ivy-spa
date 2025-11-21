# PowerShell Script to Generate Service Detail Pages
# Encoding: UTF-8 with BOM

$ErrorActionPreference = "Stop"
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

$services = @(
    @{
        file = "golden-time-24k.html"
        id = "golden-time-24k"
        slug = "golden-time-24k"
        name = "Golden Time Facial 24K"
        nameVi = "Tăng Sinh Collagen Liệu Trình Vàng 24K"
        category = "facial"
        categoryName = "Chăm Sóc Da Mặt"
        breadcrumb = "Golden Time Facial 24K"
        priceFrom = 2500000
        priceTo = 3500000
        priceDisplay = "Từ 2.500.000đ"
        duration = "90-120 phút"
        sessions = "6-8 buổi"
        warranty = "12 tháng"
        shortDesc = "Tăng sinh collagen cho da bằng liệu trình vàng 24K - Dưỡng chất quý giá thẩm thấu sâu, tái tạo làn da từ bên trong."
        longDesc = "Golden Time Facial 24K sử dụng tinh chất vàng 24K kết hợp công nghệ ion hóa, giúp dưỡng chất thấm sâu, kích thích collagen, làm săn chắc và trẻ hóa da."
        metaDesc = "Liệu trình vàng 24K tăng sinh collagen - Dưỡng da cao cấp, tái tạo từ bên trong, da săn chắc rạng rỡ."
        keywords = @("24k gold facial", "vàng 24k", "tăng sinh collagen", "dưỡng da cao cấp")
    },
    @{
        file = "nano-diamond-silk.html"
        id = "nano-diamond-silk"
        slug = "nano-diamond-silk"
        name = "Nano Diamond Silk Facial"
        nameVi = "Tái Tạo Collagen Công Nghệ Nano Diamond"
        category = "facial"
        categoryName = "Chăm Sóc Da Mặt"
        breadcrumb = "Nano Diamond Silk"
        priceFrom = 2200000
        priceTo = 3200000
        priceDisplay = "Từ 2.200.000đ"
        duration = "80-100 phút"
        sessions = "5-7 buổi"
        warranty = "12 tháng"
        shortDesc = "Tái tạo sợi collagen bằng công nghệ Nano Diamond Silk không xâm lấn - Công nghệ tiên tiến từ Hàn Quốc."
        longDesc = "Nano Diamond Silk Facial sử dụng hạt nano diamond siêu mịn kết hợp serum tơ tằm, tái tạo collagen tự nhiên, làm đầy nếp nhăn, da mịn màng như lụa."
        metaDesc = "Công nghệ Nano Diamond Silk không xâm lấn - Tái tạo collagen, làm đầy nếp nhăn, da mịn như tơ."
        keywords = @("nano diamond", "silk facial", "tái tạo collagen", "không xâm lấn")
    },
    @{
        file = "hydrafacial.html"
        id = "hydrafacial"
        slug = "hydrafacial"
        name = "HydraFacial"
        nameVi = "Điều Trị HydraFacial"
        category = "facial"
        categoryName = "Chăm Sóc Da Mặt"
        breadcrumb = "HydraFacial"
        priceFrom = 1500000
        priceTo = 2500000
        priceDisplay = "Từ 1.500.000đ"
        duration = "60-75 phút"
        sessions = "1 buổi"
        warranty = "6 tháng"
        shortDesc = "Loại bỏ tạp chất và cấp ẩm da bởi công nghệ xoáy hút - Làm sạch sâu, cấp ẩm tức thì, da rạng rỡ ngay sau liệu trình."
        longDesc = "HydraFacial sử dụng công nghệ Vortex độc quyền làm sạch sâu, loại bỏ tế bào chết, cấp ẩm và dưỡng chất, cho làn da sạch mịn, tươi sáng chỉ sau 60 phút."
        metaDesc = "HydraFacial - Công nghệ xoáy hút làm sạch sâu, cấp ẩm tức thì. Da rạng rỡ ngay sau 1 buổi."
        keywords = @("hydrafacial", "làm sạch da", "cấp ẩm", "công nghệ xoáy hút")
    }
)

foreach ($svc in $services) {
    Write-Host "Creating $($svc.file)..." -ForegroundColor Cyan
    
    # Copy template
    Copy-Item "_service-detail-template.html" $svc.file -Force
    
    # Read content
    $content = Get-Content $svc.file -Raw -Encoding UTF8
    
    # Replace meta tags
    $content = $content -replace '<meta name="description" content="\[SERVICE_NAME\] - \[SHORT_DESCRIPTION\] tại IVY Beauty & Spa">', "<meta name=`"description`" content=`"$($svc.name) - $($svc.shortDesc)`">"
    $content = $content -replace '<title>\[SERVICE_NAME\] \| IVY Beauty & Spa</title>', "<title>$($svc.name) | IVY Beauty & Spa</title>"
    
    # Replace breadcrumb
    $content = $content -replace '<a href="\[CATEGORY_SLUG\]\.html" class="breadcrumb-link">\[CATEGORY_NAME\]</a>', "<a href=`"$($svc.category).html`" class=`"breadcrumb-link`">$($svc.categoryName)</a>"
    $content = $content -replace '<span class="breadcrumb-current">\[SERVICE_NAME\]</span>', "<span class=`"breadcrumb-current`">$($svc.breadcrumb)</span>"
    
    # Replace service data
    $keywordsJson = ($svc.keywords | ForEach-Object { "'$_'" }) -join ', '
    
    $content = $content -replace "id: '\[SERVICE_ID\]'", "id: '$($svc.id)'"
    $content = $content -replace "slug: '\[SERVICE_SLUG\]'", "slug: '$($svc.slug)'"
    $content = $content -replace "name: '\[SERVICE_NAME\]'", "name: '$($svc.name)'"
    $content = $content -replace "nameVi: '\[SERVICE_NAME_VI\]'", "nameVi: '$($svc.nameVi)'"
    $content = $content -replace "category: '\[CATEGORY_ID\]'", "category: '$($svc.category)'"
    $content = $content -replace "categoryName: '\[CATEGORY_NAME\]'", "categoryName: '$($svc.categoryName)'"
    $content = $content -replace "categorySlug: '\[CATEGORY_SLUG\]'", "categorySlug: '$($svc.category)'"
    
    $content = $content -replace "from: 0, // Replace with actual price", "from: $($svc.priceFrom)"
    $content = $content -replace "to: 0,", "to: $($svc.priceTo),"
    $content = $content -replace "display: '\[PRICE_DISPLAY\]'", "display: '$($svc.priceDisplay)'"
    
    $content = $content -replace "duration: '\[DURATION\]'", "duration: '$($svc.duration)'"
    $content = $content -replace "sessions: '\[SESSIONS\]'", "sessions: '$($svc.sessions)'"
    $content = $content -replace "warranty: '\[WARRANTY\]'", "warranty: '$($svc.warranty)'"
    
    $content = $content -replace "shortDescription: '\[SHORT_DESCRIPTION\]'", "shortDescription: '$($svc.shortDesc)'"
    $content = $content -replace "longDescription: '\[LONG_DESCRIPTION\]'", "longDescription: '$($svc.longDesc)'"
    
    $content = $content -replace "heroImage: '\.\./assets/images/services/\[SERVICE_ID\]-hero\.jpg'", "heroImage: '../assets/images/services/$($svc.id)-hero.jpg'"
    $content = $content -replace "\[SERVICE_ID\]", "$($svc.id)"
    
    $content = $content -replace "metaTitle: '\[SERVICE_NAME\] \| IVY Beauty & Spa'", "metaTitle: '$($svc.name) | IVY Beauty & Spa'"
    $content = $content -replace "metaDescription: '\[META_DESCRIPTION\]'", "metaDescription: '$($svc.metaDesc)'"
    $content = $content -replace "keywords: \['\[KEYWORD_1\]', '\[KEYWORD_2\]', '\[KEYWORD_3\]'\]", "keywords: [$keywordsJson]"
    
    # Save with UTF-8 BOM
    [System.IO.File]::WriteAllText("$PWD\$($svc.file)", $content, [System.Text.UTF8Encoding]::new($true))
    
    Write-Host "✓ Created $($svc.file)" -ForegroundColor Green
}

Write-Host ""
Write-Host "All files created successfully!" -ForegroundColor Green
