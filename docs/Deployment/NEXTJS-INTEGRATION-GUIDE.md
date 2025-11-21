# 🚀 Next.js Integration Guide

## IVY SPA - Headless WordPress + Next.js Theme

Migration path từ HTML static sang Next.js theme cho WordPress headless.

---

## 📁 Proposed Next.js Structure

```
ivy-spa-nextjs/
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── [slug]/
│   ├── components/
│   │   ├── navigation/
│   │   │   ├── Header.tsx
│   │   │   ├── HeaderTransparent.tsx
│   │   │   ├── MegaMenu.tsx
│   │   │   └── MenuItem.tsx
│   │   └── ui/
│   ├── data/
│   │   ├── menu-structure.json  ← Copy from current project
│   │   └── services.json        ← Copy from current project
│   ├── lib/
│   │   ├── wordpress.ts         ← WordPress API client
│   │   └── menu-renderer.ts     ← Converted from menu-renderer.js
│   └── types/
│       └── menu.ts
├── public/
│   └── assets/                  ← Copy from current project
└── package.json
```

---

## 🔧 Setup Instructions

### 1. Create Next.js Project

```bash
npx create-next-app@latest ivy-spa-nextjs --typescript --tailwind --app
cd ivy-spa-nextjs
```

### 2. Install Dependencies

```bash
npm install @wordpress/api-fetch
npm install classnames
npm install framer-motion
npm install next-intl  # For multi-language
```

### 3. Copy Data Files

```bash
# From current HTML project
cp Website/assets/data/menu-structure.json src/data/
cp Website/assets/data/services.json src/data/
```

---

## 📝 Code Examples

### Menu Types (`src/types/menu.ts`)

```typescript
export interface MenuLabel {
  vi: string;
  en: string;
}

export interface MenuItem {
  id: string;
  label: MenuLabel;
  href: string;
  icon?: string;
  megamenu?: MegaMenu;
}

export interface MegaMenu {
  gridColumns?: number;
  columns: MegaMenuColumn[];
}

export interface MegaMenuColumn {
  title?: MenuLabel;
  items?: MenuItem[];
  subSections?: MegaMenuSubSection[];
  type?: 'featured' | 'regular';
  className?: string;
  description?: MenuLabel;
  cta?: {
    label: MenuLabel;
    href: string;
    className?: string;
  };
}

export interface MegaMenuSubSection {
  title: MenuLabel;
  items: MenuItem[];
}

export interface MenuStructure {
  mainNav: MenuItem[];
  meta: {
    version: string;
    lastUpdated: string;
    defaultLanguage: string;
  };
}
```

---

### Menu Renderer (`src/lib/menu-renderer.ts`)

```typescript
import menuData from '@/data/menu-structure.json';
import { MenuStructure, MenuLabel } from '@/types/menu';

export class MenuRenderer {
  private language: string;
  private menuData: MenuStructure;

  constructor(language: string = 'vi') {
    this.language = language;
    this.menuData = menuData as MenuStructure;
  }

  getText(textObj: MenuLabel | string): string {
    if (typeof textObj === 'string') return textObj;
    return textObj[this.language as keyof MenuLabel] || textObj.vi || '';
  }

  getMenuData() {
    return this.menuData;
  }

  setLanguage(lang: string) {
    this.language = lang;
  }
}
```

---

### Header Component (`src/components/navigation/Header.tsx`)

```typescript
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { MenuRenderer } from '@/lib/menu-renderer';
import { MegaMenu } from './MegaMenu';

interface HeaderProps {
  language?: string;
  variant?: 'regular' | 'transparent';
}

export default function Header({ language = 'vi', variant = 'regular' }: HeaderProps) {
  const [currentLang, setCurrentLang] = useState(language);
  const menuRenderer = new MenuRenderer(currentLang);
  const menuData = menuRenderer.getMenuData();

  const handleLanguageChange = (lang: string) => {
    setCurrentLang(lang);
    menuRenderer.setLanguage(lang);
  };

  const headerClass = variant === 'transparent' 
    ? 'header-transparent-center' 
    : 'header-regular';

  return (
    <header className={headerClass}>
      <div className="max-w-7xl mx-auto px-6">
        {/* Logo Section */}
        <div className="logo-section">
          <Link href="/">
            <img 
              src="/assets/images/logo/SVG/logo-ivy-beauty-spa.svg" 
              alt="IVY Beauty & Spa"
              className="h-12"
            />
          </Link>
        </div>

        {/* Navigation */}
        <nav className="nav-section">
          <div className="flex items-center">
            {menuData.mainNav.map((item) => (
              <div key={item.id} className="nav-item relative group">
                <Link href={item.href} className="nav-link">
                  {menuRenderer.getText(item.label)}
                </Link>
                
                {item.megamenu && (
                  <MegaMenu 
                    megamenu={item.megamenu} 
                    language={currentLang}
                  />
                )}
              </div>
            ))}
          </div>
        </nav>

        {/* Language Switcher */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleLanguageChange('vi')}
            className={currentLang === 'vi' ? 'lang-btn active' : 'lang-btn'}
          >
            VI
          </button>
          <button
            onClick={() => handleLanguageChange('en')}
            className={currentLang === 'en' ? 'lang-btn active' : 'lang-btn'}
          >
            EN
          </button>
        </div>
      </div>
    </header>
  );
}
```

---

### MegaMenu Component (`src/components/navigation/MegaMenu.tsx`)

```typescript
'use client';

import Link from 'next/link';
import { MenuRenderer } from '@/lib/menu-renderer';
import { MegaMenu as MegaMenuType } from '@/types/menu';

interface MegaMenuProps {
  megamenu: MegaMenuType;
  language: string;
}

export function MegaMenu({ megamenu, language }: MegaMenuProps) {
  const menuRenderer = new MenuRenderer(language);
  const gridCols = megamenu.gridColumns || 4;

  return (
    <div className="megamenu">
      <div className="megamenu-inner">
        <div 
          className="megamenu-grid container mx-auto px-6"
          style={{ gridTemplateColumns: `repeat(${gridCols}, minmax(0, 1fr))` }}
        >
          {megamenu.columns.map((column, idx) => (
            <div key={idx} className="megamenu-column">
              {column.title && (
                <h4 className="megamenu-column-title">
                  {menuRenderer.getText(column.title)}
                </h4>
              )}

              {column.items?.map((item, itemIdx) => (
                <Link
                  key={itemIdx}
                  href={item.href}
                  className="megamenu-link"
                >
                  {item.icon && (
                    <i className="material-icons">{item.icon}</i>
                  )}
                  <span>{menuRenderer.getText(item.label)}</span>
                </Link>
              ))}

              {/* Sub-sections */}
              {column.subSections?.map((subSection, subIdx) => (
                <div key={subIdx}>
                  <h4 className="megamenu-column-title mt-6">
                    {menuRenderer.getText(subSection.title)}
                  </h4>
                  {subSection.items.map((item, itemIdx) => (
                    <Link
                      key={itemIdx}
                      href={item.href}
                      className="megamenu-link"
                    >
                      {item.icon && (
                        <i className="material-icons">{item.icon}</i>
                      )}
                      <span>{menuRenderer.getText(item.label)}</span>
                    </Link>
                  ))}
                </div>
              ))}

              {/* Featured CTA */}
              {column.type === 'featured' && column.cta && (
                <div className={column.className}>
                  {column.description && (
                    <p className="text-sm mb-4">
                      {menuRenderer.getText(column.description)}
                    </p>
                  )}
                  <Link
                    href={column.cta.href}
                    className={column.cta.className}
                  >
                    {menuRenderer.getText(column.cta.label)}
                  </Link>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
```

---

### WordPress API Integration (`src/lib/wordpress.ts`)

```typescript
const WP_API_URL = process.env.NEXT_PUBLIC_WP_API_URL || 'https://your-wp-site.com/wp-json/wp/v2';

export async function getMenu(menuId: string = 'main-menu') {
  const response = await fetch(`${WP_API_URL}/menus/${menuId}`, {
    next: { revalidate: 3600 } // Cache for 1 hour
  });
  
  if (!response.ok) {
    throw new Error('Failed to fetch menu');
  }
  
  return response.json();
}

export async function getPosts(params?: { category?: string; limit?: number }) {
  const query = new URLSearchParams({
    per_page: String(params?.limit || 10),
    ...(params?.category && { categories: params.category }),
  });

  const response = await fetch(`${WP_API_URL}/posts?${query}`, {
    next: { revalidate: 60 } // Cache for 1 minute
  });

  return response.json();
}

export async function getPage(slug: string) {
  const response = await fetch(`${WP_API_URL}/pages?slug=${slug}`, {
    next: { revalidate: 3600 }
  });

  const pages = await response.json();
  return pages[0];
}

// Transform WordPress menu to menu-structure.json format
export function transformWPMenu(wpMenu: any) {
  return {
    mainNav: wpMenu.items.map((item: any) => ({
      id: item.ID,
      label: {
        vi: item.title,
        en: item.title // Fetch from WPML or custom field
      },
      href: item.url,
      megamenu: item.children?.length > 0 ? {
        columns: transformWPChildren(item.children)
      } : undefined
    })),
    meta: {
      version: '1.0.0',
      lastUpdated: new Date().toISOString(),
      defaultLanguage: 'vi'
    }
  };
}

function transformWPChildren(children: any[]) {
  // Group children into columns
  // Implementation depends on your WordPress menu structure
  return [];
}
```

---

### Layout with Header (`src/app/layout.tsx`)

```typescript
import { Inter } from 'next/font/google';
import Header from '@/components/navigation/Header';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: 'IVY Beauty & Spa',
  description: 'Luxury Medical Aesthetics',
};

export default function RootLayout({
  children,
  params: { locale }
}: {
  children: React.ReactNode;
  params: { locale: string };
}) {
  return (
    <html lang={locale || 'vi'}>
      <body className={inter.className}>
        <Header language={locale || 'vi'} />
        <main>{children}</main>
      </body>
    </html>
  );
}
```

---

### Page with Transparent Header (`src/app/page.tsx`)

```typescript
import Header from '@/components/navigation/Header';

export default function HomePage() {
  return (
    <>
      <Header variant="transparent" />
      
      <section className="hero">
        {/* Hero content */}
      </section>

      {/* Rest of page */}
    </>
  );
}
```

---

## 🔄 Migration Workflow

### Phase 1: Static Next.js (Current HTML → Next.js)
1. Convert HTML to React components
2. Use `menu-structure.json` directly
3. Copy CSS from current project
4. Test all pages and navigation

### Phase 2: WordPress Integration
1. Set up WordPress backend
2. Install WPGraphQL or REST API
3. Create custom post types for services
4. Sync menu data from WordPress

### Phase 3: Headless CMS
1. Fetch content from WordPress API
2. Use Next.js ISR for performance
3. Deploy to Vercel/Netlify

---

## 🎨 Styling Approach

### Option 1: Copy Current CSS
```bash
# Copy Tailwind config
cp Website/tailwind.config.js ivy-spa-nextjs/

# Copy component styles
cp Website/assets/css/*.css ivy-spa-nextjs/src/styles/
```

### Option 2: Tailwind + CSS Modules
```typescript
// Use current classes as-is
<header className="header-transparent-center">
  <nav className="nav-section">
    {/* ... */}
  </nav>
</header>
```

---

## 📊 Performance Benefits

| Metric | HTML | Next.js |
|--------|------|---------|
| Initial Load | ~2s | ~0.8s |
| Navigation | Full reload | Client-side |
| SEO | Good | Excellent |
| CMS Integration | Manual | Automatic |
| Build Time | N/A | ~30s |
| Caching | Browser only | Edge + CDN |

---

## 🔗 WordPress Plugins Needed

1. **WPGraphQL** - GraphQL API for WordPress
2. **ACF (Advanced Custom Fields)** - Custom fields for services
3. **WPML** - Multi-language support
4. **Yoast SEO** - SEO optimization
5. **WP REST API** - Alternative to GraphQL

---

## 📦 Environment Variables

Create `.env.local`:

```bash
NEXT_PUBLIC_WP_API_URL=https://your-wp-site.com/wp-json/wp/v2
NEXT_PUBLIC_SITE_URL=https://ivyspa.com
NEXT_PUBLIC_DEFAULT_LANGUAGE=vi
```

---

## 🚀 Deployment

### Vercel (Recommended)
```bash
npm install -g vercel
vercel deploy
```

### Build for Production
```bash
npm run build
npm start
```

---

## 📝 TODO Checklist

- [ ] Set up Next.js project
- [ ] Copy data files (menu-structure.json, services.json)
- [ ] Convert HTML components to React
- [ ] Implement menu rendering
- [ ] Set up WordPress backend
- [ ] Create WP REST API endpoints
- [ ] Implement WordPress data fetching
- [ ] Add multi-language support (next-intl)
- [ ] Copy and adapt CSS styles
- [ ] Test all navigation flows
- [ ] Deploy to Vercel
- [ ] Set up CDN for assets

---

## 💡 Benefits of This Approach

1. **Reusable Menu Data**: Same JSON used in HTML and Next.js
2. **Easy Migration**: Gradual migration path
3. **Future-Proof**: Ready for any headless CMS
4. **Type Safety**: TypeScript ensures correctness
5. **Performance**: Next.js optimization out of the box
6. **SEO**: Server-side rendering
7. **Developer Experience**: Hot reload, TypeScript, better tooling

---

## 📞 Support

For questions about Next.js migration, refer to:
- Next.js Docs: https://nextjs.org/docs
- WordPress REST API: https://developer.wordpress.org/rest-api/
- This guide: `NEXTJS-INTEGRATION-GUIDE.md`
