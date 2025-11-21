import os
import re
from pathlib import Path

# Configuration
services_folder = r"C:\Khach hang\IVY spa\Website\services"
category_pages = [
    "facial.html", "medical-treatment.html", "advanced-treatment.html",
    "anti-aging.html", "head-spa.html", "body-treatment.html",
    "massage.html", "pmu.html", "lashes.html", "packages.html",
    "waxing.html", "laser-hair-removal.html", "medical-aesthetic.html",
    "permanent-makeup.html", "facial-care.html", "skin-treatment.html",
    "body-care.html"
]

print("🔧 Fixing service detail page URLs...\n")

# Get all HTML files in services folder
html_files = [f for f in Path(services_folder).glob("*.html")
              if f.name not in category_pages
              and not f.name.startswith("_")
              and f.name != ".html"]

print(f"Found {len(html_files)} service detail files\n")

fixed_count = 0

for file_path in html_files:
    try:
        # Read file
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()
        
        original_content = content
        
        # Fix pattern: href="facial.html" -> href="services/facial.html"
        # Only fix category page links in breadcrumbs
        pattern = r'(<a href=")([a-z-]+\.html)(" class="breadcrumb-link">)'
        
        # Check if this is a category link (before the current service breadcrumb)
        def replace_if_category(match):
            full = match.group(0)
            prefix = match.group(1)
            filename = match.group(2)
            suffix = match.group(3)
            
            # Check if this filename is a category page
            if filename in category_pages:
                return f'{prefix}services/{filename}{suffix}'
            return full
        
        content = re.sub(pattern, replace_if_category, content)
        
        # Save if changed
        if content != original_content:
            with open(file_path, 'w', encoding='utf-8', newline='') as f:
                f.write(content)
            print(f"✓ Fixed: {file_path.name}")
            fixed_count += 1
        
    except Exception as e:
        print(f"✗ Error fixing {file_path.name}: {e}")

print(f"\n{'='*50}")
print(f"✓ Fixed {fixed_count}/{len(html_files)} files")
print(f"{'='*50}\n")
