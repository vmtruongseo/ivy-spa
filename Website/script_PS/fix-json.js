const fs = require('fs');

// Category images mapping
const categoryImages = {
  "facial": "https://images.unsplash.com/photo-1560750588-73207b1ef5b8?w=400&h=300&fit=crop",
  "medical-treatment": "https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=400&h=300&fit=crop",
  "advanced-treatment": "https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?w=400&h=300&fit=crop",
  "anti-aging": "https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=400&h=300&fit=crop",
  "head-spa": "https://images.unsplash.com/photo-1519823551278-64ac92734fb1?w=400&h=300&fit=crop",
  "body-treatment": "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=400&h=300&fit=crop",
  "massage": "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=400&h=300&fit=crop",
  "pmu": "https://images.unsplash.com/photo-1457972729786-0411a3b2b626?w=400&h=300&fit=crop",
  "lashes": "https://images.unsplash.com/photo-1583001931096-959e718b98fa?w=400&h=300&fit=crop",
  "packages": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=400&h=300&fit=crop",
  "waxing": "https://images.unsplash.com/photo-1519415510236-718bdfcd89c8?w=400&h=300&fit=crop",
  "laser-hair-removal": "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=400&h=300&fit=crop"
};

const filePath = String.raw`c:\Khach hang\IVY spa\Website\assets\data\services.json.broken`;
const outputPath = String.raw`c:\Khach hang\IVY spa\Website\assets\data\services-fixed.json`;

// Read original attachment content (user provided)
console.log('This script needs the original services.json from attachment');
console.log('Category images to add:');
console.log(JSON.stringify(categoryImages, null, 2));
