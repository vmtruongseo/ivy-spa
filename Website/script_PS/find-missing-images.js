/**
 * Find All Missing Images (404 Detection Script)
 * Scans all HTML/JS files and checks if referenced images exist
 * 
 * Run: node find-missing-images.js
 */

const fs = require('fs');
const path = require('path');

const WEBSITE_ROOT = path.join(__dirname);
const IMAGES_ROOT = path.join(WEBSITE_ROOT, 'assets', 'images');

// Color codes
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
  gray: '\x1b[90m'
};

// Extract image paths from file content
function extractImagePaths(content, filePath) {
  const patterns = [
    // src="path" or src='path'
    /(?:src|href)=["']([^"']+\.(?:jpg|jpeg|png|webp|svg|gif))["']/gi,
    // url(path) or url('path')
    /url\(["']?([^"')]+\.(?:jpg|jpeg|png|webp|svg|gif))["']?\)/gi,
    // onerror="this.src='path'"
    /onerror=["']this\.src=["']([^"']+)["']["']/gi,
    // JS: image: 'path' or image: "path"
    /(?:image|hero|before|after|main):\s*["']([^"']+\.(?:jpg|jpeg|png|webp|svg|gif))["']/gi
  ];
  
  const imagePaths = new Set();
  
  for (const pattern of patterns) {
    let match;
    while ((match = pattern.exec(content)) !== null) {
      let imagePath = match[1];
      
      // Skip external URLs
      if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
        continue;
      }
      
      // Skip data URIs
      if (imagePath.startsWith('data:')) {
        continue;
      }
      
      // Normalize path
      imagePath = imagePath.replace(/^\.\.\//, '');
      imagePath = imagePath.replace(/^\.\//, '');
      
      imagePaths.add(imagePath);
    }
  }
  
  return Array.from(imagePaths);
}

// Check if image file exists
function checkImageExists(imagePath) {
  const possiblePaths = [
    path.join(WEBSITE_ROOT, imagePath),
    path.join(WEBSITE_ROOT, imagePath.replace(/^assets\//, '')),
    path.join(WEBSITE_ROOT, 'assets', imagePath)
  ];
  
  for (const fullPath of possiblePaths) {
    if (fs.existsSync(fullPath)) {
      return { exists: true, path: fullPath };
    }
  }
  
  return { exists: false, path: possiblePaths[0] };
}

// Scan directory recursively
function scanDirectory(dir, fileTypes = ['.html', '.js', '.css']) {
  let files = [];
  
  const items = fs.readdirSync(dir);
  
  for (const item of items) {
    const fullPath = path.join(dir, item);
    const stat = fs.statSync(fullPath);
    
    if (stat.isDirectory()) {
      // Skip node_modules, .git, etc.
      if (!['node_modules', '.git', 'docs'].includes(item)) {
        files = files.concat(scanDirectory(fullPath, fileTypes));
      }
    } else if (stat.isFile()) {
      const ext = path.extname(item);
      if (fileTypes.includes(ext)) {
        files.push(fullPath);
      }
    }
  }
  
  return files;
}

// Main function
function findMissingImages() {
  console.log(`\n${colors.cyan}╔════════════════════════════════════════════════════════╗${colors.reset}`);
  console.log(`${colors.cyan}║  IVY BEAUTY & SPA - Missing Images Detection          ║${colors.reset}`);
  console.log(`${colors.cyan}╚════════════════════════════════════════════════════════╝${colors.reset}\n`);
  
  // Scan all HTML and JS files
  const filesToScan = [
    ...scanDirectory(path.join(WEBSITE_ROOT, 'services'), ['.html']),
    ...scanDirectory(path.join(WEBSITE_ROOT, 'components'), ['.html']),
    ...scanDirectory(path.join(WEBSITE_ROOT, 'assets', 'js'), ['.js'])
  ];
  
  const missingImages = new Map(); // path -> [files that reference it]
  const existingImages = new Set();
  let totalReferences = 0;
  
  console.log(`${colors.gray}Scanning ${filesToScan.length} files...${colors.reset}\n`);
  
  for (const file of filesToScan) {
    const content = fs.readFileSync(file, 'utf8');
    const imagePaths = extractImagePaths(content, file);
    
    for (const imagePath of imagePaths) {
      totalReferences++;
      const result = checkImageExists(imagePath);
      
      if (!result.exists) {
        if (!missingImages.has(imagePath)) {
          missingImages.set(imagePath, []);
        }
        const relPath = path.relative(WEBSITE_ROOT, file);
        missingImages.get(imagePath).push(relPath);
      } else {
        existingImages.add(imagePath);
      }
    }
  }
  
  // Display results
  console.log(`${colors.yellow}═══════════════════════════════════════════════════════${colors.reset}`);
  console.log(`${colors.yellow}SUMMARY${colors.reset}\n`);
  console.log(`  Total Image References:  ${totalReferences}`);
  console.log(`  ${colors.green}✓ Existing Images:${colors.reset}       ${existingImages.size}`);
  console.log(`  ${colors.red}✗ Missing Images:${colors.reset}        ${missingImages.size}`);
  console.log(`${colors.yellow}═══════════════════════════════════════════════════════${colors.reset}\n`);
  
  if (missingImages.size > 0) {
    console.log(`${colors.red}MISSING IMAGES (${missingImages.size}):${colors.reset}\n`);
    
    // Group by directory
    const byDirectory = new Map();
    
    for (const [imagePath, files] of missingImages.entries()) {
      const dir = path.dirname(imagePath);
      if (!byDirectory.has(dir)) {
        byDirectory.set(dir, []);
      }
      byDirectory.get(dir).push({ path: imagePath, files });
    }
    
    for (const [dir, items] of byDirectory.entries()) {
      console.log(`  ${colors.cyan}${dir}/${colors.reset}`);
      for (const { path: imagePath, files } of items) {
        const filename = path.basename(imagePath);
        const count = files.length;
        console.log(`    ${colors.red}✗${colors.reset} ${filename} ${colors.gray}(referenced by ${count} file${count > 1 ? 's' : ''})${colors.reset}`);
        
        // Show first 3 files that reference this image
        const displayFiles = files.slice(0, 3);
        for (const file of displayFiles) {
          console.log(`      ${colors.gray}→ ${file}${colors.reset}`);
        }
        if (files.length > 3) {
          console.log(`      ${colors.gray}→ ... and ${files.length - 3} more${colors.reset}`);
        }
      }
      console.log('');
    }
  }
  
  // Generate placeholder creation commands
  if (missingImages.size > 0) {
    console.log(`\n${colors.cyan}SUGGESTED ACTIONS:${colors.reset}\n`);
    
    const servicesImages = Array.from(missingImages.keys())
      .filter(p => p.includes('assets/images/services/'));
    
    if (servicesImages.length > 0) {
      console.log(`  ${colors.yellow}1. Create missing service placeholders:${colors.reset}`);
      console.log(`     ${colors.gray}Add these to create-placeholders.js:${colors.reset}\n`);
      
      const uniqueNames = new Set();
      for (const imagePath of servicesImages) {
        const filename = path.basename(imagePath, path.extname(imagePath));
        if (!filename.startsWith('default-')) {
          uniqueNames.add(filename);
        }
      }
      
      console.log(`     ${colors.gray}Missing ${uniqueNames.size} unique service images${colors.reset}\n`);
    }
    
    console.log(`  ${colors.yellow}2. OR update code to use existing placeholders:${colors.reset}`);
    console.log(`     ${colors.gray}Replace 'placeholder.jpg' with 'default-hero.jpg'${colors.reset}`);
    console.log(`     ${colors.gray}Replace specific service images with default-*.jpg${colors.reset}\n`);
  }
  
  // Save report
  const report = {
    scanDate: new Date().toISOString(),
    summary: {
      totalReferences: totalReferences,
      existingImages: existingImages.size,
      missingImages: missingImages.size
    },
    missing: Array.from(missingImages.entries()).map(([path, files]) => ({
      path,
      referencedBy: files
    })),
    existing: Array.from(existingImages)
  };
  
  const reportPath = path.join(__dirname, 'docs', 'MISSING-IMAGES-REPORT.json');
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2), 'utf8');
  
  console.log(`${colors.green}✓ Report saved:${colors.reset} ${colors.gray}${reportPath}${colors.reset}\n`);
  
  return missingImages;
}

// Run
const missing = findMissingImages();

// Exit code
process.exit(missing.size > 0 ? 1 : 0);
