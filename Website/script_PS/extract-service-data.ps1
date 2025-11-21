# Extract Service Data from Menu and Update services.json
# IVY Beauty & Spa - Coming Soon Pages Data Extraction

$ErrorActionPreference = "Stop"

Write-Host "🚀 IVY SPA - Service Data Extraction Tool" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""

# Service data extracted from IVY SERVICE MENU_VIET.md
$newServices = @(
    @{
        id = "tam-trang"
        categoryId = "body-treatment"
        name = @{
            vi = "Tẩy Tế Bào Chết & Dưỡng Trắng Toàn Thân"
            en = "Full Body Exfoliation & Whitening"
        }
        description = @{
            vi = "Lột bỏ lớp sần xỉn màu, đánh thức làn da mượt mà và rạng rỡ. Bộ liệu trình giúp tái tạo bề mặt da, làm đều màu và tiếp thêm sự tự tin từ làn da sáng khỏe."
            en = "Remove dull, uneven skin and awaken smooth, radiant skin. This treatment series helps regenerate skin surface, even out tone, and boost confidence with healthy, glowing skin."
        }
        price = 667
        duration = 90
        sessionsIncluded = 3
        image = "/assets/images/services/tam-trang.jpg"
        popular = $false
        isFree = $false
        highlights = @(
            @{ vi = "Tái tạo bề mặt da"; en = "Skin surface regeneration" }
            @{ vi = "Làm đều màu da"; en = "Even skin tone" }
            @{ vi = "Da mượt mà rạng rỡ"; en = "Smooth, radiant skin" }
            @{ vi = "3 buổi liệu trình"; en = "3 treatment sessions" }
        )
    },
    @{
        id = "giam-mo"
        categoryId = "body-treatment"
        name = @{
            vi = "Massage Tạo Dáng Vùng Bụng"
            en = "Abdominal Contouring Massage"
        }
        description = @{
            vi = "Massage chuyên sâu vùng bụng giúp kích hoạt tuần hoàn máu, hỗ trợ thải độc, giải phóng khí tồn đọng và làm gọn vòng eo rõ rệt. Hoàn hảo cho phụ nữ sau sinh hoặc người cần cải thiện vóc dáng vùng bụng."
            en = "Deep abdominal massage activates blood circulation, supports detoxification, releases trapped gas, and noticeably slims the waistline. Perfect for postpartum women or those looking to improve abdominal contour."
        }
        price = 160
        duration = 60
        image = "/assets/images/services/massage-bung.jpg"
        popular = $false
        isFree = $false
        highlights = @(
            @{ vi = "Kích hoạt tuần hoàn máu"; en = "Activates blood circulation" }
            @{ vi = "Hỗ trợ thải độc"; en = "Supports detoxification" }
            @{ vi = "Làm gọn vòng eo"; en = "Slims waistline" }
            @{ vi = "Phù hợp sau sinh"; en = "Ideal for postpartum" }
        )
    },
    @{
        id = "laser-pico"
        categoryId = "medical-treatment"
        name = @{
            vi = "Điều Trị Nám & Tàn Nhang Chuyên Sâu"
            en = "Advanced Melasma & Freckle Treatment"
        }
        description = @{
            vi = "Tác động chính xác, hiệu quả rõ rệt. Đánh bay các mảng nám cứng đầu và đốm sắc tố, phục hồi làn da đều màu, tươi sáng hơn từng ngày."
            en = "Precise action with visible results. Eliminates stubborn melasma patches and pigmentation spots, restoring even-toned, increasingly radiant skin day by day."
        }
        price = 400
        duration = 60
        sessionsIncluded = 5
        image = "/assets/images/services/dieu-tri-nam.jpg"
        popular = $true
        isFree = $false
        highlights = @(
            @{ vi = "Công nghệ y khoa tiên tiến"; en = "Advanced medical technology" }
            @{ vi = "Tác động chính xác"; en = "Precise treatment" }
            @{ vi = "Đánh bay nám cứng đầu"; en = "Eliminates stubborn melasma" }
            @{ vi = "5 buổi liệu trình"; en = "5 treatment sessions" }
        )
    },
    @{
        id = "ipl-sac-to"
        categoryId = "medical-treatment"
        name = @{
            vi = "Thải Độc Da Chuyên Sâu"
            en = "Deep Skin Detox Treatment"
        }
        description = @{
            vi = "Giải pháp 'reset' làn da. Làm sạch sâu lỗ chân lông, thanh lọc độc tố và cân bằng bã nhờn – trả lại làn da sáng khỏe, dịu mát và thông thoáng."
            en = "The ultimate skin 'reset' solution. Deep cleanses pores, purifies toxins, and balances sebum – restoring bright, healthy, cool, and breathable skin."
        }
        price = 500
        duration = 90
        image = "/assets/images/services/thai-doc-da.jpg"
        popular = $true
        isFree = $false
        highlights = @(
            @{ vi = "Làm sạch sâu lỗ chân lông"; en = "Deep pore cleansing" }
            @{ vi = "Thanh lọc độc tố"; en = "Toxin purification" }
            @{ vi = "Cân bằng bã nhờn"; en = "Sebum balancing" }
            @{ vi = "Da sáng khỏe tức thì"; en = "Instant healthy glow" }
        )
    },
    @{
        id = "oxy-led"
        categoryId = "facial"
        name = @{
            vi = "Eye Collagen Treatment"
            en = "Eye Collagen Treatment"
        }
        description = @{
            vi = "Giải pháp phục hồi vùng mắt: giảm bọng, quầng thâm và nếp nhăn. Collagen giúp tái tạo, tăng đàn hồi và làm sáng vùng da mắt mỏng manh."
            en = "Eye area recovery solution: reduces puffiness, dark circles, and wrinkles. Collagen helps regenerate, increase elasticity, and brighten delicate eye area skin."
        }
        price = 100
        duration = 60
        image = "/assets/images/services/eye-treatment.jpg"
        popular = $false
        isFree = $false
        highlights = @(
            @{ vi = "Giảm bọng mắt"; en = "Reduces eye puffiness" }
            @{ vi = "Giảm quầng thâm"; en = "Reduces dark circles" }
            @{ vi = "Giảm nếp nhăn"; en = "Reduces wrinkles" }
            @{ vi = "Tăng đàn hồi"; en = "Increases elasticity" }
        )
    },
    @{
        id = "massage-mat"
        categoryId = "massage"
        name = @{
            vi = "Massage Đá Nóng Toàn Thân"
            en = "Hot Stone Full Body Massage"
        }
        description = @{
            vi = "Đá nóng tự nhiên kết hợp kỹ thuật massage chuyên sâu giúp giải phóng căng thẳng, làm dịu cơ bắp và khơi lại trạng thái cân bằng trọn vẹn."
            en = "Natural hot stones combined with deep massage techniques release tension, soothe muscles, and restore complete balance."
        }
        price = 140
        duration = 90
        image = "/assets/images/services/massage-da-nong.jpg"
        popular = $true
        isFree = $false
        highlights = @(
            @{ vi = "Đá nóng tự nhiên"; en = "Natural hot stones" }
            @{ vi = "Giải phóng căng thẳng"; en = "Releases tension" }
            @{ vi = "Làm dịu cơ bắp"; en = "Soothes muscles" }
            @{ vi = "Cân bằng cơ thể"; en = "Restores balance" }
        )
    },
    @{
        id = "massage-body"
        categoryId = "massage"
        name = @{
            vi = "Massage Chân Thảo Dược"
            en = "Herbal Foot Massage"
        }
        description = @{
            vi = "Liệu pháp truyền thống kết hợp túi thảo dược và ấn huyệt vùng bàn chân giúp giảm mỏi, tăng tuần hoàn và mang lại cảm giác thư giãn trọn vẹn từ bước chân."
            en = "Traditional therapy combining herbal pouches and foot acupressure reduces fatigue, improves circulation, and brings complete relaxation from the feet up."
        }
        price = 100
        duration = 60
        image = "/assets/images/services/massage-chan.jpg"
        popular = $false
        isFree = $false
        highlights = @(
            @{ vi = "Thảo dược tự nhiên"; en = "Natural herbs" }
            @{ vi = "Ấn huyệt chuyên sâu"; en = "Deep acupressure" }
            @{ vi = "Giảm mỏi chân"; en = "Reduces foot fatigue" }
            @{ vi = "Tăng tuần hoàn"; en = "Improves circulation" }
        )
    },
    @{
        id = "phun-may-6d"
        categoryId = "pmu"
        name = @{
            vi = "Phun Mày Ombre Shading"
            en = "Ombre Eyebrow Shading"
        }
        description = @{
            vi = "Hiệu ứng chuyển sắc tự nhiên, tạo dáng mày mềm mại, đều màu, giúp khuôn mặt rạng rỡ mà vẫn giữ nét hài hòa."
            en = "Natural gradient effect creating soft, even-toned brows that brighten the face while maintaining harmonious features."
        }
        price = 500
        duration = 120
        sessionsIncluded = 2
        image = "/assets/images/services/phun-may-ombre.jpg"
        popular = $true
        isFree = $false
        sessionNote = @{
            vi = "Bao gồm 2 buổi: Buổi đầu thực hiện chính + Buổi 2 dặm lại trong 3 tháng"
            en = "Includes 2 sessions: Initial treatment + Touch-up within 3 months"
        }
        highlights = @(
            @{ vi = "Hiệu ứng chuyển sắc tự nhiên"; en = "Natural gradient effect" }
            @{ vi = "Dáng mày mềm mại"; en = "Soft brow shape" }
            @{ vi = "Màu đều tự nhiên"; en = "Even, natural color" }
            @{ vi = "2 buổi hoàn thiện"; en = "2 completion sessions" }
        )
    },
    @{
        id = "phun-may-nano"
        categoryId = "pmu"
        name = @{
            vi = "Sửa Dáng/Màu Chân Mày"
            en = "Eyebrow Shape/Color Correction"
        }
        description = @{
            vi = "Hiệu chỉnh dáng hoặc màu mày đã xăm cũ. Thiết kế lại đường nét chuẩn xác, lên màu cân đối và khắc phục lỗi cũ."
            en = "Corrects shape or color of previously tattooed brows. Redesigns precise contours, balances color, and fixes old mistakes."
        }
        price = 600
        duration = 120
        sessionsIncluded = 2
        image = "/assets/images/services/sua-may.jpg"
        popular = $false
        isFree = $false
        sessionNote = @{
            vi = "Bao gồm 2 buổi: Buổi đầu thực hiện chính + Buổi 2 dặm lại trong 3 tháng"
            en = "Includes 2 sessions: Initial treatment + Touch-up within 3 months"
        }
        highlights = @(
            @{ vi = "Hiệu chỉnh dáng mày cũ"; en = "Corrects old brow shape" }
            @{ vi = "Thiết kế lại chuẩn xác"; en = "Precise redesign" }
            @{ vi = "Lên màu cân đối"; en = "Balanced coloring" }
            @{ vi = "Khắc phục lỗi cũ"; en = "Fixes old mistakes" }
        )
    },
    @{
        id = "phun-mi-digital"
        categoryId = "pmu"
        name = @{
            vi = "Phun Mí Trên"
            en = "Upper Eyeliner Tattoo"
        }
        description = @{
            vi = "Tạo đường kẻ mắt sắc nét, nâng mí nhẹ nhàng giúp đôi mắt trông sâu và có hồn."
            en = "Creates sharp eyeliner, gently lifts lids to make eyes look deeper and more soulful."
        }
        price = 500
        duration = 90
        sessionsIncluded = 2
        image = "/assets/images/services/phun-mi-tren.jpg"
        popular = $false
        isFree = $false
        sessionNote = @{
            vi = "Bao gồm 2 buổi: Buổi đầu thực hiện chính + Buổi 2 dặm lại trong 3 tháng"
            en = "Includes 2 sessions: Initial treatment + Touch-up within 3 months"
        }
        highlights = @(
            @{ vi = "Đường kẻ mắt sắc nét"; en = "Sharp eyeliner" }
            @{ vi = "Nâng mí nhẹ nhàng"; en = "Gentle lid lift" }
            @{ vi = "Mắt sâu có hồn"; en = "Deeper, soulful eyes" }
            @{ vi = "2 buổi hoàn thiện"; en = "2 completion sessions" }
        )
    },
    @{
        id = "phun-moi-collagen"
        categoryId = "pmu"
        name = @{
            vi = "Phun Môi Tự Nhiên"
            en = "Natural Lip Blushing"
        }
        description = @{
            vi = "Tạo sắc môi hồng hào, tươi tắn và mềm mịn. Che khuyết điểm môi thâm, cải thiện viền môi nhạt màu."
            en = "Creates rosy, fresh, and soft lip color. Covers dark lip imperfections, improves pale lip borders."
        }
        price = 650
        duration = 120
        sessionsIncluded = 2
        image = "/assets/images/services/phun-moi.jpg"
        popular = $true
        isFree = $false
        sessionNote = @{
            vi = "Bao gồm 2 buổi: Buổi đầu thực hiện chính + Buổi 2 dặm lại trong 3 tháng"
            en = "Includes 2 sessions: Initial treatment + Touch-up within 3 months"
        }
        highlights = @(
            @{ vi = "Môi hồng hào tự nhiên"; en = "Natural rosy lips" }
            @{ vi = "Che môi thâm"; en = "Covers dark lips" }
            @{ vi = "Cải thiện viền môi"; en = "Improves lip border" }
            @{ vi = "Màu tươi tắn lâu dài"; en = "Long-lasting fresh color" }
        )
    },
    @{
        id = "xoa-xam-cu"
        categoryId = "pmu"
        name = @{
            vi = "Xóa + Chỉnh Sửa Chân Mày"
            en = "Eyebrow Removal + Correction"
        }
        description = @{
            vi = "Dành cho chân mày có mực cũ hoặc dáng sai lệch. Kết hợp công nghệ xoá mực và chỉnh sửa để tái tạo dáng mày mới, chuẩn từng đường nét."
            en = "For brows with old ink or incorrect shape. Combines removal technology and correction to recreate new brow shape with precise contours."
        }
        price = 0
        duration = 120
        image = "/assets/images/services/xoa-xam.jpg"
        popular = $false
        isFree = $false
        highlights = @(
            @{ vi = "Xóa mực cũ an toàn"; en = "Safe old ink removal" }
            @{ vi = "Công nghệ hiện đại"; en = "Modern technology" }
            @{ vi = "Tái tạo dáng mới"; en = "Recreates new shape" }
            @{ vi = "Tư vấn trực tiếp"; en = "Direct consultation required" }
        )
    },
    @{
        id = "nhuom-mi"
        categoryId = "lashes"
        name = @{
            vi = "Nối Mi Volume"
            en = "Volume Lash Extensions"
        }
        description = @{
            vi = "Nối nhiều sợi siêu mảnh/mi tạo độ dày vừa phải, mềm mại và nổi bật."
            en = "Multiple ultra-fine strands per lash create moderate thickness, soft and standout appearance."
        }
        price = 170
        duration = 90
        image = "/assets/images/services/noi-mi-volume.jpg"
        popular = $true
        isFree = $false
        highlights = @(
            @{ vi = "Nhiều sợi siêu mảnh"; en = "Multiple ultra-fine strands" }
            @{ vi = "Độ dày vừa phải"; en = "Moderate thickness" }
            @{ vi = "Mềm mại tự nhiên"; en = "Soft and natural" }
            @{ vi = "Nổi bật quyến rũ"; en = "Standout and charming" }
        )
    },
    @{
        id = "duong-mi"
        categoryId = "lashes"
        name = @{
            vi = "Nối Mi Mega Volume"
            en = "Mega Volume Lash Extensions"
        }
        description = @{
            vi = "Phong cách đậm nét, ấn tượng – phù hợp đi tiệc hoặc muốn thu hút ánh nhìn."
            en = "Bold, impressive style – perfect for parties or making a statement."
        }
        price = 200
        duration = 120
        image = "/assets/images/services/noi-mi-mega.jpg"
        popular = $false
        isFree = $false
        highlights = @(
            @{ vi = "Phong cách đậm nét"; en = "Bold style" }
            @{ vi = "Cực kỳ ấn tượng"; en = "Extremely impressive" }
            @{ vi = "Phù hợp đi tiệc"; en = "Perfect for events" }
            @{ vi = "Thu hút mọi ánh nhìn"; en = "Attracts all eyes" }
        )
    },
    @{
        id = "triet-long"
        categoryId = "waxing"
        name = @{
            vi = "Triệt Lông Công Nghệ Cao (Laser)"
            en = "Advanced Laser Hair Removal"
        }
        description = @{
            vi = "An toàn, êm dịu, không nóng rát, hiệu quả lâu dài. Công nghệ laser hiện đại giúp loại bỏ lông không mong muốn một cách vĩnh viễn."
            en = "Safe, gentle, no burning sensation, long-lasting results. Modern laser technology permanently removes unwanted hair."
        }
        price = 200
        duration = 30
        image = "/assets/images/services/triet-long-laser.jpg"
        popular = $true
        isFree = $false
        highlights = @(
            @{ vi = "Công nghệ laser tiên tiến"; en = "Advanced laser technology" }
            @{ vi = "An toàn êm dịu"; en = "Safe and gentle" }
            @{ vi = "Không nóng rát"; en = "No burning sensation" }
            @{ vi = "Hiệu quả lâu dài"; en = "Long-lasting results" }
        )
    }
)

Write-Host "📋 Total services to add: $($newServices.Count)" -ForegroundColor Green
Write-Host ""

# Read current services.json
$servicesJsonPath = "assets\data\services.json"
Write-Host "📖 Reading current services.json..." -ForegroundColor Yellow

if (-not (Test-Path $servicesJsonPath)) {
    Write-Host "❌ Error: services.json not found at $servicesJsonPath" -ForegroundColor Red
    exit 1
}

$servicesData = Get-Content $servicesJsonPath -Raw -Encoding UTF8 | ConvertFrom-Json

Write-Host "✅ Current services count: $($servicesData.services.Count)" -ForegroundColor Green
Write-Host ""

# Add new services
Write-Host "➕ Adding new services..." -ForegroundColor Yellow
$addedCount = 0

foreach ($newService in $newServices) {
    # Check if service already exists
    $existing = $servicesData.services | Where-Object { $_.id -eq $newService.id }
    
    if ($existing) {
        Write-Host "⏭️  Skipping $($newService.id) - already exists" -ForegroundColor Gray
    } else {
        # Convert hashtable to PSCustomObject for JSON serialization
        $serviceObj = [PSCustomObject]$newService
        
        # Add to services array
        $servicesData.services += $serviceObj
        $addedCount++
        Write-Host "✅ Added: $($newService.id) - $($newService.name.vi)" -ForegroundColor Green
    }
}

Write-Host ""
Write-Host "📊 Summary:" -ForegroundColor Cyan
Write-Host "   New services added: $addedCount" -ForegroundColor Green
Write-Host "   Total services now: $($servicesData.services.Count)" -ForegroundColor Green
Write-Host ""

# Backup original file
$backupPath = "assets\data\services.json.backup"
Copy-Item $servicesJsonPath $backupPath -Force
Write-Host "💾 Backup created: $backupPath" -ForegroundColor Yellow

# Save updated JSON
Write-Host "💾 Saving updated services.json..." -ForegroundColor Yellow
$servicesData | ConvertTo-Json -Depth 10 | Set-Content $servicesJsonPath -Encoding UTF8
Write-Host "✅ services.json updated successfully!" -ForegroundColor Green

Write-Host ""
Write-Host "🎉 Data extraction complete!" -ForegroundColor Cyan
Write-Host ""
Write-Host "📝 Next steps:" -ForegroundColor Yellow
Write-Host "   1. Run update-service-pages.ps1 to update HTML pages" -ForegroundColor White
Write-Host "   2. Test pages on localhost:8001" -ForegroundColor White
Write-Host "   3. Add/optimize service images" -ForegroundColor White
Write-Host ""
