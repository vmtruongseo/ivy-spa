# Script để fix tất cả hình ảnh 404 bằng Unsplash CDN URLs
# Tự động thay thế tất cả broken images trong các component files

Write-Host "IVY SPA - Fix All 404 Images Script" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Unsplash CDN URLs - High quality spa/beauty images
$imageReplacements = @{
    # VIDEOS FOLDER
    'assets/images/videos/video-1.jpg' = 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&h=450&q=80&fit=crop'
    'assets/images/videos/video-2.jpg' = 'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=800&h=450&q=80&fit=crop'
    'assets/images/videos/video-3.jpg' = 'https://images.unsplash.com/photo-1519415387722-a1c3bbef716c?w=800&h=450&q=80&fit=crop'
    'assets/images/videos/video-4.jpg' = 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=800&h=450&q=80&fit=crop'
    'assets/images/videos/video-5.jpg' = 'https://images.unsplash.com/photo-1560750588-73207b1ef5b8?w=800&h=450&q=80&fit=crop'
    'assets/images/videos/video-6.jpg' = 'https://images.unsplash.com/photo-1522338140262-f46f5913618a?w=800&h=450&q=80&fit=crop'
    'assets/images/videos/video-7.jpg' = 'https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?w=800&h=450&q=80&fit=crop'
    'assets/images/videos/video-8.jpg' = 'https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?w=800&h=450&q=80&fit=crop'
    'assets/images/videos/video-9.jpg' = 'https://images.unsplash.com/photo-1515377905703-c4788e51af15?w=800&h=450&q=80&fit=crop'
    'assets/images/videos/video-10.jpg' = 'https://images.unsplash.com/photo-1507652313519-d4e9174996dd?w=800&h=450&q=80&fit=crop'
    'assets/images/videos/video-11.jpg' = 'https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?w=800&h=450&q=80&fit=crop'
    'assets/images/videos/video-12.jpg' = 'https://images.unsplash.com/photo-1519415387722-a1c3bbef716c?w=800&h=450&q=80&fit=crop'
    'assets/images/videos/featured-video.jpg' = 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1200&h=675&q=80&fit=crop'
    'assets/images/videos/video-1-thumb.jpg' = 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=600&h=400&q=80&fit=crop'
    'assets/images/videos/video-2-thumb.jpg' = 'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=600&h=400&q=80&fit=crop'
    'assets/images/videos/video-3-thumb.jpg' = 'https://images.unsplash.com/photo-1519415387722-a1c3bbef716c?w=600&h=400&q=80&fit=crop'
    'assets/images/videos/video-4-thumb.jpg' = 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=600&h=400&q=80&fit=crop'
    'assets/images/videos/video-5-thumb.jpg' = 'https://images.unsplash.com/photo-1560750588-73207b1ef5b8?w=600&h=400&q=80&fit=crop'
    'assets/images/videos/video-6-thumb.jpg' = 'https://images.unsplash.com/photo-1522338140262-f46f5913618a?w=600&h=400&q=80&fit=crop'
    'assets/images/videos/thumb-1.jpg' = 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=300&h=200&q=80&fit=crop'
    'assets/images/videos/thumb-2.jpg' = 'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=300&h=200&q=80&fit=crop'
    'assets/images/videos/thumb-3.jpg' = 'https://images.unsplash.com/photo-1519415387722-a1c3bbef716c?w=300&h=200&q=80&fit=crop'
    'assets/images/videos/thumb-4.jpg' = 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=300&h=200&q=80&fit=crop'
    'assets/images/videos/thumb-5.jpg' = 'https://images.unsplash.com/photo-1560750588-73207b1ef5b8?w=300&h=200&q=80&fit=crop'
    'assets/images/videos/thumb-6.jpg' = 'https://images.unsplash.com/photo-1522338140262-f46f5913618a?w=300&h=200&q=80&fit=crop'
    'assets/images/videos/thumb-7.jpg' = 'https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?w=300&h=200&q=80&fit=crop'
    'assets/images/videos/thumb-8.jpg' = 'https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?w=300&h=200&q=80&fit=crop'

    # SERVICES FOLDER
    'assets/images/services/hero-main.jpg' = 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1200&h=600&q=80&fit=crop'
    'assets/images/services/facial-care.jpg' = 'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=600&h=400&q=80&fit=crop'
    'assets/images/services/skin-treatment.jpg' = 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=600&h=400&q=80&fit=crop'
    'assets/images/services/body-care.jpg' = 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=600&h=400&q=80&fit=crop'
    'assets/images/services/permanent-makeup.jpg' = 'https://images.unsplash.com/photo-1519415387722-a1c3bbef716c?w=600&h=400&q=80&fit=crop'
    'assets/images/services/lash-extensions.jpg' = 'https://images.unsplash.com/photo-1560750588-73207b1ef5b8?w=600&h=400&q=80&fit=crop'
    'assets/images/services/relaxation.jpg' = 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=600&h=400&q=80&fit=crop'
    'assets/images/services/phun-may-ombre-hero.jpg' = 'https://images.unsplash.com/photo-1519415387722-a1c3bbef716c?w=1200&h=600&q=80&fit=crop'
    'assets/images/services/phun-may-ombre.jpg' = 'https://images.unsplash.com/photo-1519415387722-a1c3bbef716c?w=600&h=400&q=80&fit=crop'
    'assets/images/services/phun-may-nano.jpg' = 'https://images.unsplash.com/photo-1522338140262-f46f5913618a?w=600&h=400&q=80&fit=crop'
    'assets/images/services/phun-may-6d.jpg' = 'https://images.unsplash.com/photo-1560750588-73207b1ef5b8?w=600&h=400&q=80&fit=crop'
    'assets/images/services/phun-moi-collagen.jpg' = 'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=600&h=400&q=80&fit=crop'
    'assets/images/services/phun-mi-digital.jpg' = 'https://images.unsplash.com/photo-1560750588-73207b1ef5b8?w=600&h=400&q=80&fit=crop'
    'assets/images/services/xoa-xam-cu.jpg' = 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=600&h=400&q=80&fit=crop'
    'assets/images/services/permanent-makeup-hero.jpg' = 'https://images.unsplash.com/photo-1519415387722-a1c3bbef716c?w=1200&h=600&q=80&fit=crop'

    # FACILITIES FOLDER
    'assets/images/facilities/reception.jpg' = 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=800&h=600&q=80&fit=crop'
    'assets/images/facilities/treatment-room.jpg' = 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&h=600&q=80&fit=crop'
    'assets/images/facilities/vip-room.jpg' = 'https://images.unsplash.com/photo-1519415387722-a1c3bbef716c?w=800&h=600&q=80&fit=crop'
    'assets/images/facilities/equipment.jpg' = 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=800&h=600&q=80&fit=crop'
    'assets/images/facilities/waiting-area.jpg' = 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=800&h=600&q=80&fit=crop'
    'assets/images/facilities/consultation.jpg' = 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&h=600&q=80&fit=crop'
    'assets/images/facilities/sterilization.jpg' = 'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=800&h=600&q=80&fit=crop'
    'assets/images/facilities/relaxation.jpg' = 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=800&h=600&q=80&fit=crop'
    'assets/images/facilities/branch1-main.jpg' = 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=1000&h=700&q=80&fit=crop'
    'assets/images/facilities/branch1-room1.jpg' = 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=600&h=400&q=80&fit=crop'
    'assets/images/facilities/branch1-room2.jpg' = 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=600&h=400&q=80&fit=crop'
    'assets/images/facilities/branch1-waiting.jpg' = 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=600&h=400&q=80&fit=crop'
    'assets/images/facilities/branch1-equipment.jpg' = 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=600&h=400&q=80&fit=crop'
    'assets/images/facilities/branch2-main.jpg' = 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1000&h=700&q=80&fit=crop'
    'assets/images/facilities/branch2-room1.jpg' = 'https://images.unsplash.com/photo-1519415387722-a1c3bbef716c?w=600&h=400&q=80&fit=crop'
    'assets/images/facilities/branch2-room2.jpg' = 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=600&h=400&q=80&fit=crop'
    'assets/images/facilities/branch2-lounge.jpg' = 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=600&h=400&q=80&fit=crop'
    'assets/images/facilities/branch2-facial.jpg' = 'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=600&h=400&q=80&fit=crop'
    'assets/images/facilities/branch3-main.jpg' = 'https://images.unsplash.com/photo-1519415387722-a1c3bbef716c?w=1000&h=700&q=80&fit=crop'
    'assets/images/facilities/branch3-room1.jpg' = 'https://images.unsplash.com/photo-1560750588-73207b1ef5b8?w=600&h=400&q=80&fit=crop'
    'assets/images/facilities/branch3-room2.jpg' = 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=600&h=400&q=80&fit=crop'
    'assets/images/facilities/branch3-consulting.jpg' = 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=600&h=400&q=80&fit=crop'
    'assets/images/facilities/branch3-tech.jpg' = 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=600&h=400&q=80&fit=crop'

    # REVIEWS FOLDER
    'assets/images/reviews/review-1.jpg' = 'https://images.unsplash.com/photo-1519415387722-a1c3bbef716c?w=600&h=400&q=80&fit=crop'
    'assets/images/reviews/review-2.jpg' = 'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=600&h=400&q=80&fit=crop'
    'assets/images/reviews/review-1a.jpg' = 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=400&h=400&q=80&fit=crop'
    'assets/images/reviews/review-1b.jpg' = 'https://images.unsplash.com/photo-1519415387722-a1c3bbef716c?w=400&h=400&q=80&fit=crop'

    # TEAM FOLDER
    'assets/images/team/founder.jpg' = 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=600&h=600&q=80&fit=crop&face=1'
    'assets/images/team/member-1.jpg' = 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&q=80&fit=crop&face=1'
    'assets/images/team/member-2.jpg' = 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&h=400&q=80&fit=crop&face=1'
    'assets/images/team/member-3.jpg' = 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&h=400&q=80&fit=crop&face=1'
    'assets/images/team/member-4.jpg' = 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&h=400&q=80&fit=crop&face=1'
    'assets/images/team/member-5.jpg' = 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=400&h=400&q=80&fit=crop&face=1'
    'assets/images/team/member-6.jpg' = 'https://images.unsplash.com/photo-1598550874175-4d0ef436c909?w=400&h=400&q=80&fit=crop&face=1'
    'assets/images/team/member-7.jpg' = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&q=80&fit=crop&face=1'
    'assets/images/team/member-8.jpg' = 'https://images.unsplash.com/photo-1590086782957-93c06ef21604?w=400&h=400&q=80&fit=crop&face=1'
    'assets/images/team/expert-nguyen-lan.jpg' = 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&h=400&q=80&fit=crop&face=1'

    # AWARDS/CERTIFIC ATES FOLDER
    'assets/images/awards/iso-certification.jpg' = 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=500&h=600&q=80&fit=crop'
    'assets/images/awards/top10-spa.jpg' = 'https://images.unsplash.com/photo-1567427017947-545c5f8d16ad?w=500&h=600&q=80&fit=crop'
    'assets/images/awards/korean-partner.jpg' = 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=500&h=600&q=80&fit=crop'
    'assets/images/awards/safety-standard.jpg' = 'https://images.unsplash.com/photo-1567427017947-545c5f8d16ad?w=500&h=600&q=80&fit=crop'
    'assets/images/awards/service-excellence.jpg' = 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=500&h=600&q=80&fit=crop'
    'assets/images/awards/innovation-award.jpg' = 'https://images.unsplash.com/photo-1567427017947-545c5f8d16ad?w=500&h=600&q=80&fit=crop'
    'assets/images/awards/green-business.jpg' = 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=500&h=600&q=80&fit=crop'
    'assets/images/awards/media-recognition.jpg' = 'https://images.unsplash.com/photo-1567427017947-545c5f8d16ad?w=500&h=600&q=80&fit=crop'
    'assets/images/certificates/top-spa-award.jpg' = 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=600&h=700&q=80&fit=crop'

    # BEFORE-AFTER FOLDER
    'assets/images/before-after/eyebrow-before.jpg' = 'https://images.unsplash.com/photo-1560750588-73207b1ef5b8?w=500&h=400&q=80&fit=crop'
    'assets/images/before-after/eyebrow-after.jpg' = 'https://images.unsplash.com/photo-1519415387722-a1c3bbef716c?w=500&h=400&q=80&fit=crop'
    'assets/images/before-after/lips-before.jpg' = 'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=500&h=400&q=80&fit=crop'
    'assets/images/before-after/lips-after.jpg' = 'https://images.unsplash.com/photo-1560750588-73207b1ef5b8?w=500&h=400&q=80&fit=crop'
    'assets/images/before-after/eyeliner-before.jpg' = 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=500&h=400&q=80&fit=crop'
    'assets/images/before-after/eyeliner-after.jpg' = 'https://images.unsplash.com/photo-1519415387722-a1c3bbef716c?w=500&h=400&q=80&fit=crop'
    'assets/images/before-after/eyebrow-6d-before.jpg' = 'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=500&h=400&q=80&fit=crop'
    'assets/images/before-after/eyebrow-6d-after.jpg' = 'https://images.unsplash.com/photo-1560750588-73207b1ef5b8?w=500&h=400&q=80&fit=crop'

    # BLOG FOLDER
    'assets/images/blog/featured-eyebrow-trends-2024-large.jpg' = 'https://images.unsplash.com/photo-1519415387722-a1c3bbef716c?w=1200&h=600&q=80&fit=crop'
    'assets/images/blog/ombre-eyebrow-example.jpg' = 'https://images.unsplash.com/photo-1560750588-73207b1ef5b8?w=800&h=500&q=80&fit=crop'
    'assets/images/blog/misty-eyebrow-result.jpg' = 'https://images.unsplash.com/photo-1519415387722-a1c3bbef716c?w=800&h=500&q=80&fit=crop'
}

# Tìm tất cả file HTML component
$componentFiles = Get-ChildItem -Path "components" -Recurse -Filter "*.html"

$totalFiles = 0
$totalReplacements = 0

foreach ($file in $componentFiles) {
    $content = Get-Content -Path $file.FullName -Raw -Encoding UTF8
    $originalContent = $content
    $fileModified = $false

    foreach ($oldPath in $imageReplacements.Keys) {
        $newPath = $imageReplacements[$oldPath]
        
        if ($content -match [regex]::Escape($oldPath)) {
            $content = $content -replace [regex]::Escape($oldPath), $newPath
            $fileModified = $true
            $totalReplacements++
            Write-Host "  OK Fixed: $oldPath" -ForegroundColor Green
            Write-Host "     New URL: $newPath" -ForegroundColor DarkGray
        }
    }

    if ($fileModified) {
        $content | Set-Content -Path $file.FullName -Encoding UTF8 -NoNewline
        $totalFiles++
        Write-Host "OK Updated: $($file.Name)" -ForegroundColor Yellow
        Write-Host ""
    }
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "COMPLETE!" -ForegroundColor Green
Write-Host "   Files modified: $totalFiles" -ForegroundColor Yellow
Write-Host "   Images replaced: $totalReplacements" -ForegroundColor Yellow
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "   1. Test in browser: http://localhost:8000" -ForegroundColor White
Write-Host "   2. Check console for any remaining 404s" -ForegroundColor White
Write-Host "   3. Verify images load correctly" -ForegroundColor White
Write-Host ""
