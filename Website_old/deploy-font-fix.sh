#!/bin/bash
# Deploy script để upload font files lên server

echo "🚀 IVY SPA - Deploy Font Fix to Server"
echo "========================================"

# Các files cần upload
FILES=(
    "Website/assets/fonts/FUTURA-VH/futura.css"
    "Website/assets/css/ivy-theme-variables.css"
    "Website/version2/design-system.html"
    "Website/version2/index.html"
    "Website/version2/design-analysis.html"
    "Website/version2/ui-component-inventory.html"
)

echo ""
echo "📦 Files to upload:"
for file in "${FILES[@]}"; do
    echo "  - $file"
done

echo ""
echo "⚠️  IMPORTANT STEPS:"
echo "1. Upload these files to your web server"
echo "2. Clear server-side cache (if using CDN/caching)"
echo "3. Clear browser cache on client: Ctrl + Shift + Delete"
echo "4. Test with hard refresh: Ctrl + Shift + R"
echo ""
echo "🔍 Verify on server:"
echo "curl -I https://your-domain.com/assets/fonts/FUTURA-VH/futura.css?v=2025-10-30"
echo "Check Last-Modified header should be today's date"
echo ""

# FTP upload example (uncomment and configure)
# FTP_HOST="ftp.yourdomain.com"
# FTP_USER="your_username"
# FTP_PASS="your_password"
# 
# for file in "${FILES[@]}"; do
#     echo "Uploading $file..."
#     curl -T "$file" --user "$FTP_USER:$FTP_PASS" "ftp://$FTP_HOST/$file"
# done

echo "✅ Done! Remember to clear CDN cache if applicable."
