'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useTheme } from 'next-themes';
import { 
  Facebook, 
  Instagram, 
  Youtube, 
  Phone, 
  Mail, 
  Clock, 
  MapPin 
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/components/features/language/LanguageContext';
import type { Location } from '@/types/global';
import { Navigation } from '@/payload-types';

import { PartnersCarousel } from '@/components/features/partners/PartnersCarousel';

// Custom TikTok Icon since it's not in Lucide (or use a similar one)
const TikTokIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/>
  </svg>
);

interface FooterProps {
  menuData?: {
    col1?: { vi?: Navigation; en?: Navigation } | null;
    col2?: { vi?: Navigation; en?: Navigation } | null;
    col3?: { vi?: Navigation; en?: Navigation } | null;
  };
  locations?: Location[];
}

export function Footer({ menuData, locations: propLocations }: FooterProps) {
  const { language, t } = useLanguage();
  const { theme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Filter out virtual locations
  const visibleLocations = (propLocations || []).filter(l => l.type !== 'virtual');
  
  const [locations, setLocations] = useState<Location[]>(visibleLocations);
  const [primaryBranch, setPrimaryBranch] = useState<Location | null>(visibleLocations.find(l => l.isPrimary) || visibleLocations[0] || null);
  const [loading, setLoading] = useState(!propLocations?.length);

  // Helper to resolve menu items
  const getMenuItems = (colData?: { vi?: Navigation; en?: Navigation } | null) => {
    // Use 'vi' as default for server-side rendering to match initial state
    const currentLang = mounted ? language : 'vi';
    const nav = colData?.[currentLang as 'vi' | 'en'] || colData?.en;
    return nav?.items?.map(item => ({
      label: item.label || '',
      href: item.url || (item.reference?.value as any)?.slug || '#',
    })) || [];
  };

  const col1Items = getMenuItems(menuData?.col1);
  const col2Items = getMenuItems(menuData?.col2);
  const col3Items = getMenuItems(menuData?.col3);

  // Fallback data if CMS is empty
  const defaultCol1 = [
    { href: '/services/facial-care', label: { vi: 'Chăm Sóc Da Mặt', en: 'Facial Care' } },
    { href: '/services/skin-treatment', label: { vi: 'Điều Trị Da', en: 'Skin Treatment' } },
    { href: '/services/body-care', label: { vi: 'Chăm Sóc Body', en: 'Body Care' } },
    { href: '/services/permanent-makeup', label: { vi: 'Phun Xăm Thẩm Mỹ', en: 'Permanent Makeup' } },
    { href: '/services/lash-extensions', label: { vi: 'Nối Mi', en: 'Lash Extensions' } },
    { href: '/services/relaxation', label: { vi: 'Thư Giãn', en: 'Relaxation' } },
  ];

  const defaultCol2 = [
    { href: '/about', label: { vi: 'Giới Thiệu', en: 'Introduction' } },
    { href: '/about#story', label: { vi: 'Câu Chuyện Thương Hiệu', en: 'Brand Story' } },
    { href: '/about#experts', label: { vi: 'Đội Ngũ Chuyên Gia', en: 'Our Experts' } },
    { href: '/about#facilities', label: { vi: 'Cơ Sở Vật Chất', en: 'Facilities' } },
    { href: '/about#certificates', label: { vi: 'Chứng Nhận & Giải Thưởng', en: 'Certificates & Awards' } },
  ];

  const defaultCol3 = [
    { href: '/reviews', label: { vi: 'Khách Hàng Đánh Giá', en: 'Reviews' } },
    { href: '/beauty-journeys', label: { vi: 'Hành Trình Làm Đẹp', en: 'Beauty Journeys' } },
    { href: '/promotions', label: { vi: 'Ưu Đãi & Khuyến Mãi', en: 'Promotions' } },
    { href: '/blog', label: { vi: 'Blog & Tin Tức', en: 'Blog & News' } },
    { href: '/faq', label: { vi: 'Câu Hỏi Thường Gặp', en: 'FAQ' } },
  ];

  useEffect(() => {
    if (propLocations && propLocations.length > 0) return;

    async function fetchLocations() {
      try {
        const response = await fetch('/assets/data/locations.json');
        if (!response.ok) throw new Error('Failed to load locations');
        const data = await response.json();
        const locs = data.locations || [];
        // Filter out virtual locations
        const physicalLocs = locs.filter((l: Location) => l.type !== 'virtual');
        
        setLocations(physicalLocs);
        setPrimaryBranch(physicalLocs.find((l: Location) => l.isPrimary) || physicalLocs[0]);
      } catch (error) {
        console.error('Error loading locations:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchLocations();
  }, [propLocations]);

  const currentYear = new Date().getFullYear();

  return (
    <footer id="global-footer" className="bg-gradient-to-br from-[#F8F9FA] to-white dark:from-[#0f1010] dark:to-[#0f1010] text-ivy-text-secondary dark:text-white/80 pt-16 border-t border-ivy-text-primary/10 dark:border-white/10">
      <div className="container mx-auto px-6 max-w-[1280px]">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_1fr] gap-10 pb-12 border-b border-ivy-text-primary/10 dark:border-white/10">
          
          {/* Column 1: About IVY */}
          <div className="flex flex-col gap-4 lg:col-span-1 md:col-span-2">
            <div className="flex items-center gap-3 mb-4">
              <Image 
                src="/assets/images/SVG/logo-ivy-beauty-spa-2025.svg" 
                alt="IVY Beauty & Spa" 
                width={120} 
                height={40} 
                className="text-ivy-primary"
              />
            </div>
            
            <p suppressHydrationWarning className="font-montserrat text-sm font-medium leading-relaxed text-ivy-text-secondary/75 dark:text-white/70 mb-4">
              {!mounted || language === 'vi' 
                ? 'Kết hợp tinh hoa dưỡng da phương Đông với công nghệ y khoa tiên tiến từ Bắc Mỹ, mang đến làn da khỏe đẹp bền vững. Với sự tin yêu của hàng ngàn khách hàng, IVY là nơi bạn tìm thấy sự tái sinh và vẻ đẹp tự tin.'
                : 'Combining Eastern skincare essence with advanced medical technology from North America, bringing sustainable healthy skin. Trusted by thousands of customers, IVY is where you find rebirth and confident beauty.'}
            </p>
            
            {/* Social Media */}
            <div className="flex gap-3">
              <a href="https://facebook.com/ivybeautyspa" target="_blank" rel="noopener noreferrer" className="w-10 h-10 flex items-center justify-center rounded-full bg-ivy-primary/10 border border-ivy-primary/20 text-ivy-primary transition-all duration-300 hover:bg-ivy-primary hover:text-white hover:-translate-y-1 dark:bg-white/10 dark:border-transparent dark:text-white dark:hover:bg-ivy-primary" aria-label="Facebook">
                <Facebook className="w-5 h-5" />
              </a>
              <a href="https://instagram.com/ivybeautyspa" target="_blank" rel="noopener noreferrer" className="w-10 h-10 flex items-center justify-center rounded-full bg-ivy-primary/10 border border-ivy-primary/20 text-ivy-primary transition-all duration-300 hover:bg-ivy-primary hover:text-white hover:-translate-y-1 dark:bg-white/10 dark:border-transparent dark:text-white dark:hover:bg-ivy-primary" aria-label="Instagram">
                <Instagram className="w-5 h-5" />
              </a>
              <a href="https://youtube.com/@ivybeautyspa" target="_blank" rel="noopener noreferrer" className="w-10 h-10 flex items-center justify-center rounded-full bg-ivy-primary/10 border border-ivy-primary/20 text-ivy-primary transition-all duration-300 hover:bg-ivy-primary hover:text-white hover:-translate-y-1 dark:bg-white/10 dark:border-transparent dark:text-white dark:hover:bg-ivy-primary" aria-label="YouTube">
                <Youtube className="w-5 h-5" />
              </a>
              <a href="https://tiktok.com/@ivybeautyspa" target="_blank" rel="noopener noreferrer" className="w-10 h-10 flex items-center justify-center rounded-full bg-ivy-primary/10 border border-ivy-primary/20 text-ivy-primary transition-all duration-300 hover:bg-ivy-primary hover:text-white hover:-translate-y-1 dark:bg-white/10 dark:border-transparent dark:text-white dark:hover:bg-ivy-primary" aria-label="TikTok">
                <TikTokIcon className="w-5 h-5" />
              </a>
            </div>
          </div>
          
          {/* Column 2: Services */}
          <div className="flex flex-col gap-4">
            <h3 suppressHydrationWarning className="font-montserrat text-base font-semibold text-ivy-text-primary dark:text-white mb-2">
              {menuData?.col1?.[language as 'vi' | 'en']?.title || (language === 'vi' ? 'Dịch Vụ' : 'Services')}
            </h3>
            <ul className="flex flex-col gap-3">
              {(col1Items.length > 0 ? col1Items : defaultCol1).map((link) => (
                <li key={link.href}>
                  <Link 
                    href={link.href} 
                    className="font-montserrat text-sm font-medium text-ivy-text-secondary/75 dark:text-white/70 hover:text-ivy-primary hover:translate-x-1 transition-all duration-200 inline-block"
                  >
                    {'label' in link && typeof link.label === 'string' 
                      ? link.label 
                      : (link as any).label?.[language] || ''}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          
          {/* Column 3: About IVY */}
          <div className="flex flex-col gap-4">
            <h3 suppressHydrationWarning className="font-montserrat text-base font-semibold text-ivy-text-primary dark:text-white mb-2">
              {menuData?.col2?.[language as 'vi' | 'en']?.title || t('footer.aboutUs')}
            </h3>
            <ul className="flex flex-col gap-3">
              {(col2Items.length > 0 ? col2Items : defaultCol2).map((link) => (
                <li key={link.href}>
                  <Link 
                    href={link.href} 
                    className="font-montserrat text-sm font-medium text-ivy-text-secondary/75 dark:text-white/70 hover:text-ivy-primary hover:translate-x-1 transition-all duration-200 inline-block"
                  >
                    {'label' in link && typeof link.label === 'string' 
                      ? link.label 
                      : (link as any).label?.[language] || ''}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          
          {/* Column 4: Resources */}
          <div className="flex flex-col gap-4">
            <h3 suppressHydrationWarning className="font-montserrat text-base font-semibold text-ivy-text-primary dark:text-white mb-2">
              {menuData?.col3?.[language as 'vi' | 'en']?.title || t('footer.quickLinks')}
            </h3>
            <ul className="flex flex-col gap-3">
              {(col3Items.length > 0 ? col3Items : defaultCol3).map((link) => (
                <li key={link.href}>
                  <Link 
                    href={link.href} 
                    className="font-montserrat text-sm font-medium text-ivy-text-secondary/75 dark:text-white/70 hover:text-ivy-primary hover:translate-x-1 transition-all duration-200 inline-block"
                  >
                    {'label' in link && typeof link.label === 'string' 
                      ? link.label 
                      : (link as any).label?.[language] || ''}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          
          {/* Column 5: Contact Info (Dynamic) */}
          <div className="flex flex-col gap-4">
            <h3 suppressHydrationWarning className="font-montserrat text-base font-semibold text-ivy-text-primary dark:text-white mb-2">
              {t('footer.contact')}
            </h3>
            
            {primaryBranch ? (
              <>
                {/* Hotline */}
                <div className="flex gap-3 items-start">
                  <Phone className="w-5 h-5 text-ivy-primary mt-0.5 shrink-0" />
                  <div>
                    <p className="font-montserrat text-sm text-ivy-text-secondary/50 dark:text-white/50 mb-1">Hotline</p>
                    <a href={`tel:${primaryBranch.phone.replace(/[^0-9]/g, '')}`} className="font-montserrat text-sm font-medium text-ivy-text-primary dark:text-white hover:text-ivy-primary transition-colors">
                      {primaryBranch.phone}
                    </a>
                  </div>
                </div>
                
                {/* Email */}
                <div className="flex gap-3 items-start">
                  <Mail className="w-5 h-5 text-ivy-primary mt-0.5 shrink-0" />
                  <div>
                    <p className="font-montserrat text-sm text-ivy-text-secondary/50 dark:text-white/50 mb-1">Email</p>
                    <a href={`mailto:${primaryBranch.email}`} className="font-montserrat text-sm font-medium text-ivy-text-primary dark:text-white hover:text-ivy-primary transition-colors break-all">
                      {primaryBranch.email}
                    </a>
                  </div>
                </div>
                
                {/* Hours */}
                <div className="flex gap-3 items-start">
                  <Clock className="w-5 h-5 text-ivy-primary mt-0.5 shrink-0" />
                  <div>
                    <p suppressHydrationWarning className="font-montserrat text-sm text-ivy-text-secondary/50 dark:text-white/50 mb-1">
                      {t('footer.hours')}
                    </p>
                    <div className="font-montserrat text-sm font-medium text-ivy-text-primary dark:text-white">
                      <p>Mon-Fri: {primaryBranch.hours?.monday?.display?.[language] || '10:00 AM – 7:30 PM'}</p>
                      <p>Sat: {primaryBranch.hours?.saturday?.display?.[language] || '10:00 AM – 7:00 PM'}</p>
                      <p>Sun: {primaryBranch.hours?.sunday?.display?.[language] || '11:00 AM – 6:00 PM'}</p>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="text-sm text-ivy-text-secondary/50">Loading contact info...</div>
            )}
          </div>
        </div>
        
        {/* Branches Section */}
        <div className="py-12 border-b border-ivy-text-primary/10 dark:border-white/10">
          <h3 suppressHydrationWarning className="font-montserrat text-lg font-semibold text-center text-ivy-text-primary dark:text-white mb-8 relative after:content-[''] after:absolute after:-bottom-3 after:left-1/2 after:-translate-x-1/2 after:w-[60px] after:h-[3px] after:bg-ivy-primary after:rounded-full">
            {language === 'vi' ? 'Hệ Thống Chi Nhánh' : 'Our Branches'}
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-[1200px] mx-auto">
            {loading ? (
              <div suppressHydrationWarning className="col-span-full text-center py-8 text-ivy-text-secondary/50">
                {language === 'vi' ? 'Đang tải chi nhánh...' : 'Loading branches...'}
              </div>
            ) : (
              locations.map((location, index) => (
                <Link 
                  key={location.id} 
                  href={`/locations#${location.id}`}
                  className="flex gap-4 items-start p-5 bg-ivy-primary/5 border-[1.5px] border-ivy-primary/15 rounded-xl transition-all duration-300 hover:bg-ivy-primary/10 hover:border-ivy-primary hover:-translate-y-0.5 hover:shadow-lg dark:bg-white/5 dark:border-white/10 dark:hover:bg-white/10"
                >
                  <MapPin className="w-6 h-6 text-ivy-primary shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <h4 className="font-montserrat text-base font-semibold text-ivy-text-primary dark:text-white mb-2">
                      {location.name?.[language] || location.name?.vi || location.name?.en || ''}
{/*                       {location.isPrimary && (
                        <span className="text-ivy-gold text-sm ml-2 font-normal">
                          {language === 'vi' ? '(Chính)' : '(Main)'}
                        </span>
                      )}
 */}                    </h4>
                    <p className="font-montserrat text-sm text-ivy-text-secondary/70 dark:text-white/60 leading-relaxed">
                      {location.address?.full?.[language] || location.address?.full?.vi || location.address?.full?.en || ''}
                    </p>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
        
        {/* Partners Section */}
        <div className="py-8 border-b border-ivy-text-primary/10 dark:border-white/10">
          <h3 suppressHydrationWarning className="font-montserrat text-sm font-semibold uppercase tracking-wider text-ivy-text-secondary/50 dark:text-white/50 text-center mb-6">
            {language === 'vi' ? 'Đối Tác Của Chúng Tôi' : 'Our Partners'}
          </h3>
          <PartnersCarousel />
        </div>
        
        {/* Footer Bottom */}
        <div className="py-6 flex flex-col md:flex-row justify-between items-center gap-4 text-center md:text-left">
          <p className="font-futura text-sm text-ivy-text-secondary/50 dark:text-white/50">
            © {currentYear} IVY Beauty & Spa. All rights reserved.
          </p>
          
          <div className="flex flex-wrap justify-center gap-3 items-center">
            <Link suppressHydrationWarning href="/privacy-policy" className="font-futura text-sm text-ivy-text-secondary/50 dark:text-white/50 hover:text-ivy-primary transition-colors">
              {language === 'vi' ? 'Chính Sách Bảo Mật' : 'Privacy Policy'}
            </Link>
            <span className="text-ivy-text-secondary/30 dark:text-white/30">•</span>
            <Link suppressHydrationWarning href="/terms-of-service" className="font-futura text-sm text-ivy-text-secondary/50 dark:text-white/50 hover:text-ivy-primary transition-colors">
              {language === 'vi' ? 'Điều Khoản Sử Dụng' : 'Terms of Service'}
            </Link>
            <span className="text-ivy-text-secondary/30 dark:text-white/30">•</span>
            <button 
              suppressHydrationWarning
              onClick={() => window.dispatchEvent(new Event('openCookieSettings'))} 
              className="font-futura text-sm text-ivy-text-secondary/50 dark:text-white/50 hover:text-ivy-primary transition-colors bg-transparent border-none cursor-pointer p-0"
            >
              {language === 'vi' ? 'Cài Đặt Cookie' : 'Cookie Settings'}
            </button>
            <span className="text-ivy-text-secondary/30 dark:text-white/30">•</span>
            <Link href="/site-map" className="font-futura text-sm text-ivy-text-secondary/50 dark:text-white/50 hover:text-ivy-primary transition-colors">
              Sitemap
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
