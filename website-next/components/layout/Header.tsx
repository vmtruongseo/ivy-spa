'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useTheme } from 'next-themes';
import { Search, ShoppingBag, Menu as MenuIcon, X, Globe, Moon, Sun } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { MegaMenu } from '@/components/layout/MegaMenu';
import { MobileMenu } from '@/components/layout/MobileMenu';
import { useBooking } from '@/components/features/booking/BookingContext';
import { useLanguage } from '@/components/features/language/LanguageContext';
import { useCart } from '@/components/features/cart/CartContext';
import { useUI } from '@/components/providers/UIContext';
import { MENU_CONFIG } from '@/config/menu';
import dynamic from 'next/dynamic';
import { Navigation } from '@/payload-types';

const GlobalSearch = dynamic(() => import('@/components/features/search/GlobalSearch').then(mod => mod.GlobalSearch), {
  ssr: false
});

interface HeaderProps {
  menuData?: {
    vi?: Navigation;
    en?: Navigation;
  } | null;
}

export function Header({ menuData }: HeaderProps) {
  const { openBooking } = useBooking();
  const { language, setLanguage } = useLanguage();
  const { items, openCart } = useCart();
  const { theme, setTheme } = useTheme();
  const {
    isSearchOpen, openSearch, closeSearch,
    isMobileMenuOpen, openMobileMenu, closeMobileMenu, toggleMobileMenu
  } = useUI();

  const [isScrolled, setIsScrolled] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const menuTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Clear timeout on unmount
  useEffect(() => {
    return () => {
      if (menuTimeoutRef.current) {
        clearTimeout(menuTimeoutRef.current);
      }
    };
  }, []);

  // Menu hover handlers with delay
  const handleMenuEnter = useCallback((menuId: string) => {
    if (menuTimeoutRef.current) {
      clearTimeout(menuTimeoutRef.current);
      menuTimeoutRef.current = null;
    }
    setActiveMenu(menuId);
  }, []);

  const handleMenuLeave = useCallback(() => {
    menuTimeoutRef.current = setTimeout(() => {
      setActiveMenu(null);
    }, 150); // 150ms delay before closing
  }, []);

  const pathname = usePathname();
  const isHome = pathname === '/' || pathname === '/home';

  // Avoid hydration mismatch by forcing server language (vi) until mounted
  const displayLanguage = mounted ? language : 'vi';

  // Resolve dynamic menu items if available
  const currentMenuData = menuData?.[displayLanguage as 'vi' | 'en'] || menuData?.en;

  const navItems = currentMenuData?.items?.map((item, index) => {
    // Try to find matching config for Mega Menu by label (case insensitive)
    const configItem = MENU_CONFIG.mainNav.find(c =>
      c.label[displayLanguage as 'vi' | 'en']?.toLowerCase() === item.label?.toLowerCase()
    );

    return {
      id: configItem?.id || `nav-${index}`,
      label: { vi: item.label, en: item.label }, // Payload label is already localized in currentMenuData
      href: item.url || (item.reference?.value as any)?.slug || '#',
      megamenu: configItem?.megamenu // Preserve mega menu if matched
    };
  }) || MENU_CONFIG.mainNav;

  // Avoid hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    console.log('Header State:', {
      pathname,
      isHome,
      isScrolled,
      activeMenu,
      isTransparent: isHome && !isScrolled && !activeMenu
    });
  }, [pathname, isHome, isScrolled, activeMenu]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    // Check initial scroll position
    handleScroll();

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Header is transparent only on Home, when not scrolled, and when no menu is active
  const isTransparent = isHome && !isScrolled && !activeMenu;

  // Find active mega menu data
  const activeMegaMenu = activeMenu ? navItems.find(item => item.id === activeMenu)?.megamenu : null;

  const renderNav = (isCompact: boolean) => (
    <nav className={cn("flex items-center relative", isCompact ? "gap-6" : "gap-8")}>
      {navItems.map((item) => (
        <div
          key={item.id}
          className="group relative h-full flex items-center"
          onMouseEnter={() => handleMenuEnter(item.id)}
          onMouseLeave={handleMenuLeave}
        >
          <Link
            href={item.href}
            className={cn(
              "relative py-2 text-sm font-montserrat font-semibold uppercase tracking-wider transition-colors",
              pathname === item.href || activeMenu === item.id
                ? (isTransparent ? "text-white" : "text-ivy-primary")
                : (isTransparent ? "text-white/90 hover:text-white" : "text-ivy-text-secondary hover:text-ivy-text-primary")
            )}
          >
            {typeof item.label === 'string' ? item.label : item.label[language as 'vi' | 'en']}
            <span
              className={cn(
                "absolute left-0 w-full h-0.5 transform origin-center transition-transform duration-300",
                "-bottom-1",
                isTransparent ? "bg-white" : "bg-ivy-primary",
                pathname === item.href || activeMenu === item.id
                  ? "scale-x-100"
                  : "scale-x-0 group-hover:scale-x-100"
              )}
            />
          </Link>
        </div>
      ))}
    </nav>
  );

  return (
    <header
      className={cn(
        "z-50 transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] border-b",
        isHome ? "absolute top-0 left-0 right-0" : "fixed top-0 left-0 right-0",
        isTransparent
          ? "bg-transparent border-transparent text-white"
          : "bg-white/95 backdrop-blur-md border-gray-100 text-ivy-text-secondary shadow-sm",
        isScrolled ? "py-2" : "py-4"
      )}
      onMouseLeave={handleMenuLeave}
    >
      <div className="container mx-auto px-4 md:px-8">
        <div className="flex flex-col w-full">

          {/* Top Row: Left Action + Logo/Menu + Right Action */}
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4 w-full">

            {/* Left Actions */}
            <div className="flex items-center justify-start gap-4">
              {/* Desktop/Mobile Left Actions: Language & Theme */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setLanguage(language === 'vi' ? 'en' : 'vi')}
                  className={cn(
                    "p-2 transition-colors rounded-full flex items-center gap-1",
                    isTransparent
                      ? "text-white hover:text-white hover:bg-white/20"
                      : "text-ivy-text-secondary hover:text-ivy-primary hover:bg-gray-50"
                  )}
                >
                  <Globe className="w-5 h-5" />
                  <span className="text-xs font-medium uppercase hidden sm:inline" suppressHydrationWarning>{language}</span>
                </button>
                <button
                  onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                  className={cn(
                    "p-2 transition-colors rounded-full",
                    isTransparent
                      ? "text-white hover:text-white hover:bg-white/20"
                      : "text-ivy-text-secondary hover:text-ivy-primary hover:bg-gray-50"
                  )}
                >
                  {mounted && theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Center: Logo (Default) OR Menu (Scrolled) */}
            <div className="flex flex-col items-center justify-center transition-all duration-500">
              {/* Logo - Visible when !isScrolled */}
              <div
                className={cn(
                  "transition-all duration-500 ease-[cubic-bezier(0.25,1,0.5,1)] flex justify-center items-center",
                  isScrolled ? "h-0 w-0 opacity-0 overflow-hidden" : "h-[48px] w-auto opacity-100"
                )}
              >
                <Link href="/" className="block h-full relative">
                  <Image
                    src="/assets/images/logo.svg"
                    alt="IVY Beauty & Spa"
                    width={0}
                    height={0}
                    sizes="(max-width: 768px) 100px, 200px"
                    className={cn(
                      "w-auto h-full object-contain transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)]",
                      isTransparent && "brightness-0 invert-[0.67] sepia-[0.3] saturate-[1085%] hue-rotate-[358deg] brightness-[0.92] contrast-[0.87]"
                    )}
                    style={{
                      width: 'auto',
                      height: '100%',
                      filter: isTransparent
                        ? 'brightness(0) saturate(100%) invert(67%) sepia(30%) saturate(1085%) hue-rotate(358deg) brightness(92%) contrast(87%)'
                        : 'none'
                    }}
                    priority
                  />
                </Link>
              </div>

              {/* Menu - Visible when isScrolled */}
              <div className={cn(
                "hidden lg:flex transition-all duration-500 ease-[cubic-bezier(0.25,1,0.5,1)]",
                isScrolled ? "h-auto w-auto opacity-100 scale-100" : "h-0 w-0 opacity-0 overflow-hidden scale-95"
              )}>
                {renderNav(true)}
              </div>
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-4 justify-end">
              <button
                onClick={openSearch}
                className={cn(
                  "p-2 transition-colors rounded-full",
                  isTransparent
                    ? "text-white hover:text-white hover:bg-white/20"
                    : "text-ivy-text-secondary hover:text-ivy-primary hover:bg-gray-50"
                )}
              >
                <Search className="w-5 h-5" />
              </button>

              <button
                onClick={openCart}
                className={cn(
                  "p-2 transition-colors rounded-full relative",
                  isTransparent
                    ? "text-white hover:text-white hover:bg-white/20"
                    : "text-ivy-text-secondary hover:text-ivy-primary hover:bg-gray-50"
                )}
              >
                <ShoppingBag className="w-5 h-5" />
                {items.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-ivy-primary text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                    {items.length}
                  </span>
                )}
              </button>

              <Button
                variant={isTransparent ? "outline" : "primary"}
                size="sm"
                onClick={() => openBooking()}
                className={cn(
                  "hidden lg:flex rounded-full px-6",
                  isTransparent && "border-white text-white hover:bg-white hover:text-ivy-primary hover:border-white"
                )}
              >
                {displayLanguage === 'vi' ? 'ĐẶT LỊCH' : 'BOOK NOW'}
              </Button>

              {/* Mobile Menu Toggle */}
              <div className="lg:hidden">
                <button
                  onClick={toggleMobileMenu}
                  className={cn(
                    "p-2 transition-colors",
                    isTransparent ? "text-white hover:text-ivy-primary-light" : "text-ivy-text-secondary hover:text-ivy-primary"
                  )}
                >
                  {isMobileMenuOpen ? <X className="w-6 h-6" /> : <MenuIcon className="w-6 h-6" />}
                </button>
              </div>
            </div>
          </div>

          {/* Bottom Row: Navigation Menu (Default) */}
          <div className={cn(
            "hidden lg:flex justify-center w-full transition-all duration-500 ease-[cubic-bezier(0.25,1,0.5,1)] origin-top",
            isScrolled ? "h-0 opacity-0 overflow-hidden mt-0 scale-y-0" : "h-auto opacity-100 mt-4 scale-y-100"
          )}>
            {renderNav(false)}
          </div>

        </div>
      </div>

      {/* Full Width Mega Menu Container */}
      {activeMegaMenu && activeMenu && (
        <div
          className="absolute top-full left-0 w-full"
          onMouseEnter={() => handleMenuEnter(activeMenu)}
          onMouseLeave={handleMenuLeave}
        >
          <MegaMenu
            data={activeMegaMenu}
            isVisible={true}
          />
        </div>
      )}

      {/* Mobile Menu */}
      <MobileMenu
        isOpen={isMobileMenuOpen}
        onClose={closeMobileMenu}
      />

      {/* Global Features */}
      <GlobalSearch isOpen={isSearchOpen} onClose={closeSearch} />
    </header>
  );
}
