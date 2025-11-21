# 🚀 Next.js Migration - Quick Start Guide

**Start Date:** December 2025  
**Duration:** 4 weeks  
**Difficulty:** Intermediate  

---

## 📋 Prerequisites

Before starting, ensure you have:
- ✅ Node.js 18+ installed
- ✅ Git installed
- ✅ VS Code with TypeScript extension
- ✅ Current project at 95% completion
- ✅ All data files ready (11 JSON files)

---

## ⚡ Quick Start (10 minutes)

### Step 1: Create Next.js Project
```bash
# Navigate to parent directory
cd "c:\Khach hang\IVY spa"

# Create Next.js 14 project
npx create-next-app@latest ivy-spa-nextjs --typescript --tailwind --app --src-dir

# Follow prompts:
# ✔ Would you like to use ESLint? … Yes
# ✔ Would you like to use Turbopack? … No
# ✔ Would you like to customize the default import alias? … No

cd ivy-spa-nextjs
```

### Step 2: Install Dependencies
```bash
npm install next-intl classnames date-fns react-hook-form zod @hookform/resolvers
npm install -D @types/node @types/react @types/react-dom
```

### Step 3: Copy Data Files
```bash
# Create data directory
New-Item -ItemType Directory -Path "src\data" -Force

# Copy JSON files from current project
Copy-Item "..\Website\assets\data\*.json" "src\data\"
Copy-Item "..\Website\assets\data\translations" "src\data\translations" -Recurse
```

### Step 4: Copy Assets
```bash
# Copy images, fonts, icons
Copy-Item "..\Website\assets\images" "public\assets\images" -Recurse
Copy-Item "..\Website\assets\fonts" "public\assets\fonts" -Recurse
```

### Step 5: Update Tailwind Config
Copy Tailwind config from current project:
```bash
Copy-Item "..\Website\tailwind.config.js" "tailwind.config.js" -Force
```

Edit `tailwind.config.js`:
```javascript
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'spa-primary': '#0ABAB5',
        'spa-gold': '#BF9850',
        'spa-ink': '#2B2C28',
        'spa-body': '#FFFAFB',
      },
      fontFamily: {
        playfair: ['Playfair', 'serif'],
        montserrat: ['Montserrat', 'sans-serif'],
        futura: ['Futura', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
```

### Step 6: Test Development Server
```bash
npm run dev
```

Visit http://localhost:3000 - you should see Next.js default page ✅

---

## 📝 First Component: TypeScript Types

Create `src/types/service.ts`:
```typescript
export interface ServiceTranslation {
  title: string;
  description: string;
  shortDesc: string;
}

export interface Service {
  id: string;
  categoryId: string;
  vi: ServiceTranslation;
  en: ServiceTranslation;
  price: {
    value: number;
    currency: string;
  };
  duration: number;
  featured: boolean;
}
```

Create `src/types/menu.ts`:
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
}

export interface MenuStructure {
  mainNav: MenuItem[];
}
```

---

## 🔧 First Data Loader

Create `src/lib/data/services.ts`:
```typescript
import servicesData from '@/data/services.json';
import { Service } from '@/types/service';

export async function getServices(): Promise<Service[]> {
  return servicesData.services as Service[];
}

export async function getService(id: string): Promise<Service | undefined> {
  const services = await getServices();
  return services.find(s => s.id === id);
}

export async function getFeaturedServices(): Promise<Service[]> {
  const services = await getServices();
  return services.filter(s => s.featured);
}
```

---

## 🎨 First React Component: Header

Create `src/components/layout/Header.tsx`:
```typescript
'use client';

import Link from 'next/link';
import { useState } from 'react';

export default function Header() {
  const [language, setLanguage] = useState<'vi' | 'en'>('vi');

  return (
    <header className="bg-white shadow-sm">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center">
            <img 
              src="/assets/images/logo/SVG/logo-ivy-beauty-spa.svg" 
              alt="IVY Beauty & Spa"
              className="h-12"
            />
          </Link>

          {/* Navigation */}
          <nav className="flex gap-8">
            <Link href="/services" className="text-spa-ink hover:text-spa-primary">
              {language === 'vi' ? 'Dịch Vụ' : 'Services'}
            </Link>
            <Link href="/about" className="text-spa-ink hover:text-spa-primary">
              {language === 'vi' ? 'Về Chúng Tôi' : 'About'}
            </Link>
            <Link href="/contact" className="text-spa-ink hover:text-spa-primary">
              {language === 'vi' ? 'Liên Hệ' : 'Contact'}
            </Link>
          </nav>

          {/* Language Switcher */}
          <div className="flex gap-2">
            <button
              onClick={() => setLanguage('vi')}
              className={`px-3 py-1 rounded ${
                language === 'vi' ? 'bg-spa-primary text-white' : 'text-spa-ink'
              }`}
            >
              VI
            </button>
            <button
              onClick={() => setLanguage('en')}
              className={`px-3 py-1 rounded ${
                language === 'en' ? 'bg-spa-primary text-white' : 'text-spa-ink'
              }`}
            >
              EN
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
```

---

## 📄 First Page: Homepage

Update `src/app/page.tsx`:
```typescript
import { getFeaturedServices } from '@/lib/data/services';

export default async function HomePage() {
  const featuredServices = await getFeaturedServices();

  return (
    <main>
      {/* Hero Section */}
      <section className="bg-spa-body py-20">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <h1 className="font-playfair text-5xl font-bold text-spa-ink mb-4">
            IVY Beauty & Spa
          </h1>
          <p className="font-futura text-xl text-spa-ink/70 mb-8">
            Luxury Medical Aesthetics
          </p>
          <button className="bg-spa-primary text-white px-8 py-3 rounded-lg font-montserrat font-semibold hover:bg-spa-primary/90">
            Đặt Lịch Ngay
          </button>
        </div>
      </section>

      {/* Featured Services */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="font-playfair text-4xl font-bold text-spa-ink mb-12 text-center">
            Dịch Vụ Nổi Bật
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {featuredServices.slice(0, 6).map(service => (
              <div 
                key={service.id}
                className="bg-white border border-spa-ink/10 rounded-2xl overflow-hidden hover:shadow-lg transition-shadow"
              >
                <div className="p-6">
                  <h3 className="font-playfair text-xl font-bold text-spa-ink mb-2">
                    {service.vi.title}
                  </h3>
                  <p className="font-futura text-sm text-spa-ink/70 mb-4">
                    {service.vi.shortDesc}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="font-montserrat text-lg font-semibold text-spa-primary">
                      ${service.price.value}
                    </span>
                    <button className="text-spa-primary font-montserrat font-semibold text-sm hover:underline">
                      Xem Chi Tiết →
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
```

---

## 🔄 Update Root Layout

Update `src/app/layout.tsx`:
```typescript
import type { Metadata } from 'next';
import { Playfair_Display, Montserrat } from 'next/font/google';
import Header from '@/components/layout/Header';
import './globals.css';

const playfair = Playfair_Display({ 
  subsets: ['latin'],
  variable: '--font-playfair',
});

const montserrat = Montserrat({ 
  subsets: ['latin'],
  variable: '--font-montserrat',
});

export const metadata: Metadata = {
  title: 'IVY Beauty & Spa - Luxury Medical Aesthetics',
  description: 'Premium medical aesthetics and spa services',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi" className={`${playfair.variable} ${montserrat.variable}`}>
      <body className="font-futura">
        <Header />
        {children}
      </body>
    </html>
  );
}
```

---

## ✅ Verify Your Setup

Run these checks:

1. **Dev server running?**
   ```bash
   npm run dev
   ```
   Visit http://localhost:3000 ✅

2. **Data loading?**
   - Check if featured services appear on homepage ✅

3. **TypeScript working?**
   - No red squiggly lines in VS Code ✅

4. **Navigation works?**
   - Click Services/About/Contact links ✅
   - Language switcher changes text ✅

---

## 📚 Next Steps

After completing Quick Start:

1. **Week 1:** Complete Phase 1 (Foundation)
   - Add Footer component
   - Add MegaMenu component
   - Set up i18n with next-intl

2. **Week 2:** Complete Phase 2 (Core Components)
   - Convert menu-renderer.js to React
   - Add BookingModal component
   - Add GlobalSearch component

3. **Week 3:** Complete Phase 3 (Page Templates)
   - Create all page routes
   - Implement dynamic routes
   - Add service detail page

4. **Week 4:** Complete Phase 4-7 (Features & Deployment)
   - Add booking functionality
   - Create API routes
   - Deploy to Vercel

---

## 🆘 Troubleshooting

**Issue: Cannot find module '@/...'**
- Check `tsconfig.json` has correct paths configuration

**Issue: Tailwind classes not working**
- Verify `tailwind.config.js` content paths
- Check `globals.css` has Tailwind directives

**Issue: Fonts not loading**
- Install Google Fonts: `npm install next/font`
- Check font variable classes in layout.tsx

**Issue: Data not loading**
- Verify JSON files are in `src/data/`
- Check import paths are correct
- Use `console.log()` to debug

---

## 📞 Resources

- **Full Migration Plan:** `/docs/Deployment/NEXTJS-MIGRATION-PLAN-2025-11.md`
- **Next.js Docs:** https://nextjs.org/docs
- **TypeScript Docs:** https://www.typescriptlang.org/docs
- **Tailwind Docs:** https://tailwindcss.com/docs

---

**Ready to start?** 🚀

Run:
```bash
npx create-next-app@latest ivy-spa-nextjs --typescript --tailwind --app --src-dir
```

Then follow the steps above!

**Estimated Time:** 1-2 hours to complete Quick Start  
**Next Milestone:** Working homepage with featured services  
**Full Migration:** 4 weeks
