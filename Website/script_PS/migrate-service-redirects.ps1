# 🔄 Redirect Script - Old Service URLs → New Dynamic Page
# Author: IVY Beauty & Spa Dev Team
# Date: November 14, 2025
# Purpose: Copy index.html to all old service files for auto-redirect

# IMPORTANT: Backup old files first!
Write-Host "🚀 Service URL Redirect Migration" -ForegroundColor Cyan
Write-Host "=================================" -ForegroundColor Cyan
Write-Host ""

# Step 1: Backup old service files
$backupDir = "c:\Khach hang\IVY spa\Website\docs\legacy-service-pages"
$servicesDir = "c:\Khach hang\IVY spa\Website\services"

if (!(Test-Path $backupDir)) {
    Write-Host "📦 Creating backup directory..." -ForegroundColor Yellow
    New-Item -ItemType Directory -Path $backupDir -Force | Out-Null
}

Write-Host "📦 Backing up old service files..." -ForegroundColor Yellow
Copy-Item "$servicesDir\*.html" -Destination $backupDir -Force
Write-Host "✅ Backup complete: $backupDir" -ForegroundColor Green
Write-Host ""

# Step 2: Create redirect template
$redirectTemplate = @"
<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Redirecting...</title>
    <style>
        body {
            font-family: 'Futura', 'Montserrat', sans-serif;
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
            margin: 0;
            background: linear-gradient(135deg, #FFFAFB 0%, rgba(10, 186, 181, 0.05) 100%);
        }
        .redirect-message {
            text-align: center;
            padding: 48px;
            background: white;
            border-radius: 24px;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.1);
            max-width: 500px;
        }
        .spinner {
            width: 48px;
            height: 48px;
            border: 4px solid rgba(10, 186, 181, 0.1);
            border-top-color: #0ABAB5;
            border-radius: 50%;
            animation: spin 0.8s linear infinite;
            margin: 0 auto 24px;
        }
        @keyframes spin {
            to { transform: rotate(360deg); }
        }
        h2 {
            font-family: 'Playfair', serif;
            color: #2B2C28;
            margin: 0 0 12px 0;
        }
        p {
            color: rgba(43, 44, 40, 0.7);
            margin: 0;
        }
    </style>
    <script>
        (function() {
            const path = window.location.pathname;
            const filename = path.split('/').pop().replace('.html', '');
            
            if (filename && filename !== 'index') {
                // Redirect to new dynamic page
                const newUrl = '../service-detail.html?id=' + filename;
                console.log('Redirecting:', path, '→', newUrl);
                
                // Use replace to avoid back button issues
                window.location.replace(newUrl);
            } else {
                // Fallback to services listing
                window.location.replace('../services.html');
            }
        })();
    </script>
</head>
<body>
    <div class="redirect-message">
        <div class="spinner"></div>
        <h2>Đang chuyển hướng...</h2>
        <p>Bạn đang được chuyển đến trang mới</p>
    </div>
</body>
</html>
"@

# Step 3: Get all service HTML files (exclude special files)
$excludeFiles = @(
    'index.html',
    '_service-detail-template.html',
    '.html'
)

$serviceFiles = Get-ChildItem -Path $servicesDir -Filter "*.html" | Where-Object {
    $excludeFiles -notcontains $_.Name
}

Write-Host "📝 Found $($serviceFiles.Count) service files to update" -ForegroundColor Cyan
Write-Host ""

# Step 4: Ask for confirmation
Write-Host "⚠️  WARNING: This will overwrite all service HTML files!" -ForegroundColor Red
Write-Host "   Old files are backed up to: $backupDir" -ForegroundColor Yellow
Write-Host ""
$confirm = Read-Host "Continue? (yes/no)"

if ($confirm -ne "yes") {
    Write-Host "❌ Migration cancelled" -ForegroundColor Red
    exit
}

# Step 5: Replace all service files with redirect template
Write-Host ""
Write-Host "🔄 Applying redirect template to all service files..." -ForegroundColor Yellow
Write-Host ""

$successCount = 0
$errorCount = 0

foreach ($file in $serviceFiles) {
    try {
        # Write redirect template to file
        Set-Content -Path $file.FullName -Value $redirectTemplate -Force
        
        Write-Host "✅ $($file.Name)" -ForegroundColor Green
        $successCount++
        
    } catch {
        Write-Host "❌ $($file.Name) - Error: $_" -ForegroundColor Red
        $errorCount++
    }
}

Write-Host ""
Write-Host "=================================" -ForegroundColor Cyan
Write-Host "✅ Migration Complete!" -ForegroundColor Green
Write-Host ""
Write-Host "📊 Results:" -ForegroundColor Cyan
Write-Host "   Success: $successCount files" -ForegroundColor Green
Write-Host "   Errors:  $errorCount files" -ForegroundColor $(if($errorCount -gt 0){"Red"}else{"Green"})
Write-Host ""
Write-Host "📝 Next Steps:" -ForegroundColor Yellow
Write-Host "   1. Test redirects: Open any old service URL" -ForegroundColor White
Write-Host "   2. Update internal links to use new format:" -ForegroundColor White
Write-Host "      /services/hydrafacial.html → /service-detail.html?id=hydrafacial" -ForegroundColor Cyan
Write-Host "   3. Update sitemap.xml with new URLs" -ForegroundColor White
Write-Host "   4. Monitor 404 errors for missed URLs" -ForegroundColor White
Write-Host ""

# Step 6: Create URL mapping file for reference
$mappingFile = "$backupDir\url-mapping.txt"
$mapping = @"
# Service URL Migration Map
# Generated: $(Get-Date -Format "yyyy-MM-dd HH:mm:ss")
# Total Services: $($serviceFiles.Count)

Old URL → New URL
================================

"@

foreach ($file in $serviceFiles) {
    $slug = $file.BaseName
    $mapping += "/services/$($file.Name) → /service-detail.html?id=$slug`n"
}

Set-Content -Path $mappingFile -Value $mapping
Write-Host "📋 URL mapping saved: $mappingFile" -ForegroundColor Cyan
Write-Host ""
Write-Host "🎉 All done! Old service files now redirect to dynamic page." -ForegroundColor Green
