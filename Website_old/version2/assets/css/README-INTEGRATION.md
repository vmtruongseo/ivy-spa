# IVY BEAUTY SPA - Theme Integration Guide

## 📦 Tích hợp với WordPress/Elementor

### Bước 1: Import CSS Variables

#### WordPress Theme (functions.php)
```php
function ivy_enqueue_theme_styles() {
    wp_enqueue_style(
        'ivy-theme-variables',
        get_template_directory_uri() . '/assets/css/ivy-theme-variables.css',
        array(),
        '1.0.0',
        'all'
    );
}
add_action('wp_enqueue_scripts', 'ivy_enqueue_theme_styles', 5);
```

#### Elementor (Custom CSS)
```css
/* Paste entire ivy-theme-variables.css vào:
   Elementor > Settings > Custom CSS
   hoặc
   Appearance > Customize > Additional CSS
*/
```

---

### Bước 2: Sử dụng Variables trong Elementor

#### Trong Elementor Editor:

**Typography:**
```css
/* Heading Widget */
selector {
    font-family: var(--ivy-font-display);
    font-size: var(--ivy-text-3xl);
    font-weight: var(--ivy-weight-bold);
    color: var(--ivy-text-primary);
}

/* Button Widget */
selector {
    font-family: var(--ivy-font-ui);
    font-size: var(--ivy-text-base);
    font-weight: var(--ivy-weight-semibold);
    background-color: var(--ivy-primary);
    border-radius: var(--ivy-border-radius-full);
    padding: var(--ivy-space-3) var(--ivy-space-6);
    transition: var(--ivy-transition-all);
}

/* Text Widget */
selector {
    font-family: var(--ivy-font-body);
    font-size: var(--ivy-text-base);
    line-height: var(--ivy-leading-normal);
    color: var(--ivy-text-secondary);
}
```

**Colors:**
```css
/* Primary Button */
background-color: var(--ivy-primary);
color: var(--ivy-white);

/* Hover State */
background-color: var(--ivy-primary-dark);

/* Secondary Style */
background-color: var(--ivy-primary-light);
color: var(--ivy-primary);

/* Text Links */
color: var(--ivy-text-secondary);

/* Hover */
color: var(--ivy-primary);
```

**Spacing:**
```css
/* Container Padding */
padding: var(--ivy-space-lg);

/* Section Spacing */
margin-bottom: var(--ivy-space-3xl);

/* Card Padding */
padding: var(--ivy-space-6);
```

---

### Bước 3: Elementor Global Styles

**Tạo Global Theme Style trong Elementor:**

1. **Đi đến:** `Elementor > Custom Fonts & Colors`

2. **Typography:**
   - **Headings:** Playfair
     - Primary: 40px / Bold
     - Secondary: 32px / Bold
     - Tertiary: 24px / Semibold
   
   - **Body:** Futura
     - Base: 15px / Regular
     - Line Height: 1.6
   
   - **Accent (Buttons/Nav):** Montserrat
     - Buttons: 15px / Semibold
     - Navigation: 15px / Medium

3. **Colors:**
   - **Primary:** `#0ABAB5` (Tiffany Blue)
   - **Secondary:** `#2B2C28` (Ink)
   - **Text:** `#2B2C28`
   - **Accent:** `#BF9850` (Gold)
   - **Background:** `#FFFAFB`

---

## 📱 Tích hợp với Mobile App

### React Native

```javascript
// theme.js
export const IvyTheme = {
  colors: {
    primary: '#0ABAB5',
    primaryLight: '#EBFBFA',
    text: {
      primary: '#2B2C28',
      secondary: 'rgba(43, 44, 40, 0.75)',
      muted: 'rgba(43, 44, 40, 0.5)',
    },
    background: '#FFFAFB',
    gold: '#BF9850',
  },
  fonts: {
    display: 'PlayfairDisplay-Bold',
    ui: 'Montserrat-SemiBold',
    body: 'Futura-Book',
  },
  spacing: {
    xs: 8,
    sm: 12,
    md: 16,
    lg: 24,
    xl: 32,
    '2xl': 40,
  },
  borderRadius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    full: 9999,
  },
  shadows: {
    sm: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.04,
      shadowRadius: 12,
      elevation: 2,
    },
    md: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.06,
      shadowRadius: 24,
      elevation: 4,
    },
  },
};

// Usage
import { IvyTheme } from './theme';

const Button = styled.TouchableOpacity`
  background-color: ${IvyTheme.colors.primary};
  padding: ${IvyTheme.spacing.sm}px ${IvyTheme.spacing.lg}px;
  border-radius: ${IvyTheme.borderRadius.full}px;
`;
```

### Flutter

```dart
// ivy_theme.dart
import 'package:flutter/material.dart';

class IvyTheme {
  // Colors
  static const Color primary = Color(0xFF0ABAB5);
  static const Color primaryLight = Color(0xFFEBFBFA);
  static const Color ink = Color(0xFF2B2C28);
  static const Color bodyBg = Color(0xFFFFFAFB);
  static const Color gold = Color(0xFFBF9850);
  
  // Typography
  static const String fontDisplay = 'PlayfairDisplay';
  static const String fontUI = 'Montserrat';
  static const String fontBody = 'Futura';
  
  // Text Styles
  static const TextStyle heading1 = TextStyle(
    fontFamily: fontDisplay,
    fontSize: 40,
    fontWeight: FontWeight.w700,
    color: ink,
    height: 1.3,
  );
  
  static const TextStyle bodyText = TextStyle(
    fontFamily: fontBody,
    fontSize: 15,
    fontWeight: FontWeight.w400,
    color: ink,
    height: 1.6,
  );
  
  static const TextStyle buttonText = TextStyle(
    fontFamily: fontUI,
    fontSize: 15,
    fontWeight: FontWeight.w600,
    letterSpacing: 0.3,
  );
  
  // Spacing
  static const double spaceXS = 8.0;
  static const double spaceSM = 12.0;
  static const double spaceMD = 16.0;
  static const double spaceLG = 24.0;
  static const double spaceXL = 32.0;
  
  // Border Radius
  static const double radiusSM = 8.0;
  static const double radiusMD = 12.0;
  static const double radiusLG = 16.0;
  static const double radiusXL = 24.0;
  static const double radiusFull = 9999.0;
  
  // ThemeData
  static ThemeData get theme {
    return ThemeData(
      primaryColor: primary,
      scaffoldBackgroundColor: bodyBg,
      fontFamily: fontBody,
      
      textTheme: const TextTheme(
        displayLarge: heading1,
        bodyLarge: bodyText,
        labelLarge: buttonText,
      ),
      
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          backgroundColor: primary,
          foregroundColor: Colors.white,
          padding: const EdgeInsets.symmetric(
            horizontal: spaceLG,
            vertical: spaceSM,
          ),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(radiusFull),
          ),
          textStyle: buttonText,
        ),
      ),
    );
  }
}

// Usage in MaterialApp
MaterialApp(
  theme: IvyTheme.theme,
  home: HomePage(),
);
```

---

## 🎨 Design Tokens Export

### JSON Format (cho Design Systems)

```json
{
  "colors": {
    "primary": {
      "value": "#0ABAB5",
      "type": "color",
      "description": "Tiffany Blue - Main brand color"
    },
    "primary-light": {
      "value": "#EBFBFA",
      "type": "color"
    },
    "text": {
      "primary": {
        "value": "#2B2C28",
        "type": "color"
      },
      "secondary": {
        "value": "rgba(43, 44, 40, 0.75)",
        "type": "color"
      }
    }
  },
  "typography": {
    "fontFamily": {
      "display": {
        "value": "Playfair",
        "type": "fontFamily"
      },
      "ui": {
        "value": "Montserrat",
        "type": "fontFamily"
      },
      "body": {
        "value": "Futura",
        "type": "fontFamily"
      }
    },
    "fontSize": {
      "xs": { "value": "11px", "type": "dimension" },
      "sm": { "value": "13px", "type": "dimension" },
      "base": { "value": "15px", "type": "dimension" },
      "lg": { "value": "18px", "type": "dimension" },
      "xl": { "value": "24px", "type": "dimension" }
    }
  },
  "spacing": {
    "xs": { "value": "8px", "type": "dimension" },
    "sm": { "value": "12px", "type": "dimension" },
    "md": { "value": "16px", "type": "dimension" },
    "lg": { "value": "24px", "type": "dimension" }
  }
}
```

---

## 🔧 Customization

### Override Variables

```css
/* Custom overrides - place AFTER ivy-theme-variables.css */
:root {
    /* Change primary color */
    --ivy-primary: #YOUR_COLOR;
    
    /* Adjust spacing scale */
    --ivy-space-lg: 2rem;  /* Instead of 1.5rem */
    
    /* Change font family */
    --ivy-font-body: 'Your Font', sans-serif;
}
```

### WordPress Child Theme

```css
/* style.css in child theme */
@import url('../parent-theme/assets/css/ivy-theme-variables.css');

/* Your custom overrides */
:root {
    --ivy-primary: #YOUR_BRAND_COLOR;
}
```

---

## 📚 Component Examples

### Button Component (HTML + CSS)

```html
<button class="ivy-btn ivy-btn-primary">
    Đặt lịch ngay
</button>
```

```css
.ivy-btn {
    font-family: var(--ivy-font-ui);
    font-size: var(--ivy-text-base);
    font-weight: var(--ivy-weight-semibold);
    padding: var(--ivy-space-3) var(--ivy-space-6);
    border-radius: var(--ivy-border-radius-full);
    border: none;
    cursor: pointer;
    transition: var(--ivy-transition-all);
}

.ivy-btn-primary {
    background-color: var(--ivy-primary);
    color: var(--ivy-white);
}

.ivy-btn-primary:hover {
    background-color: var(--ivy-primary-dark);
    transform: translateY(-2px);
    box-shadow: var(--ivy-shadow-md);
}
```

### Card Component

```html
<div class="ivy-card">
    <h3 class="ivy-card-title">Spa Treatment</h3>
    <p class="ivy-card-text">Luxury relaxation experience</p>
    <button class="ivy-btn ivy-btn-primary">Learn More</button>
</div>
```

```css
.ivy-card {
    background: var(--ivy-white);
    padding: var(--ivy-card-padding);
    border-radius: var(--ivy-card-border-radius);
    box-shadow: var(--ivy-card-shadow);
    border: 1px solid var(--ivy-border-color);
    transition: var(--ivy-transition-all);
}

.ivy-card:hover {
    box-shadow: var(--ivy-shadow-lg);
    transform: translateY(-4px);
}

.ivy-card-title {
    font-family: var(--ivy-font-display);
    font-size: var(--ivy-text-xl);
    font-weight: var(--ivy-weight-bold);
    color: var(--ivy-text-primary);
    margin-bottom: var(--ivy-space-sm);
}

.ivy-card-text {
    font-family: var(--ivy-font-body);
    font-size: var(--ivy-text-base);
    color: var(--ivy-text-secondary);
    line-height: var(--ivy-leading-normal);
    margin-bottom: var(--ivy-space-lg);
}
```

---

## ✅ Checklist Integration

- [ ] Import `ivy-theme-variables.css` vào project
- [ ] Setup Global Styles trong Elementor/WordPress
- [ ] Test responsive trên mobile/tablet/desktop
- [ ] Verify font loading (Playfair, Montserrat, Futura)
- [ ] Check color consistency với brand guidelines
- [ ] Test dark mode (nếu cần)
- [ ] Verify accessibility (contrast ratios, focus states)
- [ ] Performance check (CSS file size, loading time)

---

## 🆘 Support & Documentation

**CSS Variables Reference:**
- 📁 File: `ivy-theme-variables.css`
- 📄 Full docs: Xem comments trong file CSS

**Contact:**
- Design System Owner: IVY Beauty Spa Team
- Version: 1.0.0
- Last Updated: 2025

---

**Happy Coding! 🎨✨**
