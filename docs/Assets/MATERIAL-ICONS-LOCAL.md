# Material Icons - Local Font Setup

## ✅ Setup Complete

Material Icons giờ được load từ **local font file** thay vì Google Fonts CDN.

### 📁 File Structure

```
Website/
├── assets/
│   ├── fonts/
│   │   └── material-icons/
│   │       └── material-icons.woff2  ← Local font file
│   └── css/
│       ├── material-icons-local.css  ← Icon CSS (imported by theme.css)
│       └── theme.css                  ← Main theme (imports above)
```

### 🎨 Usage

#### Basic Usage
```html
<span class="material-icons">home</span>
<span class="material-icons">star</span>
<span class="material-icons">check_circle</span>
```

#### With Size Classes
```html
<span class="material-icons md-18">home</span>  <!-- 18px -->
<span class="material-icons md-24">home</span>  <!-- 24px (default) -->
<span class="material-icons md-36">home</span>  <!-- 36px -->
<span class="material-icons md-48">home</span>  <!-- 48px -->
```

#### With Color Classes
```html
<span class="material-icons md-primary">star</span>      <!-- Tiffany Blue -->
<span class="material-icons md-gold">workspace_premium</span>  <!-- Gold -->
<span class="material-icons md-ink">home</span>          <!-- Ink -->
```

#### Custom Styling
```html
<span class="material-icons" style="font-size: 64px; color: #0ABAB5;">favorite</span>
```

### 🔧 Technical Details

**Font Family:** `Material Icons`
**Format:** `woff2` (modern, compressed)
**Display:** `block` (prevents FOIT - Flash of Invisible Text)
**Features:** Ligatures enabled via `font-feature-settings: 'liga'`

### ✅ Advantages

1. **No External Dependencies** - Works offline
2. **Faster Loading** - No CDN latency
3. **No CORS Issues** - Same origin
4. **No CSP Conflicts** - Self-hosted
5. **Reliable** - Not affected by Google Fonts downtime

### 📝 Updated Files

All main pages now load Material Icons via local CSS:
- home.html
- about.html
- contact.html
- services.html
- services-search.html
- locations.html
- pricing.html
- promotions.html
- faq.html
- videos.html
- relaxation.html
- reviews.html

### 🧪 Testing

Open `test-local-icons.html` to verify all icons load correctly.

### 🔄 Cache Busting

Current version: `theme.css?v=2025-11-13-local`

To force browser reload after changes:
- Press **Ctrl+Shift+R** (Windows/Linux)
- Press **Cmd+Shift+R** (Mac)
- Or run: `.\update-cache-bust.ps1`

### 📚 Icon Reference

Full icon list: https://fonts.google.com/icons

Common icons used in IVY Spa:
- `home` - Homepage/Breadcrumb
- `chevron_right` - Navigation arrows
- `star` - Ratings/Reviews
- `check_circle` - Features/Benefits
- `location_on` - Address
- `phone` - Contact
- `email` - Contact
- `search` - Search functionality
- `menu` - Mobile menu
- `close` - Close buttons
- `favorite` - Favorites
- `person` - User profile
