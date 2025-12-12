'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Cookie, Shield, BarChart, Megaphone } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { logCookieConsent } from '@/actions/cookie-audit';

interface CookieConsentProps {
  marketingSettings?: {
    fbPixelId?: string;
    googleAnalyticsId?: string;
    gtmId?: string;
  }
}

export function CookieConsent({ marketingSettings }: CookieConsentProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [showPreferences, setShowPreferences] = useState(false);
  const [preferences, setPreferences] = useState({
    essential: true,
    analytics: true,
    marketing: true
  });

  const activateScripts = (prefs: typeof preferences) => {
    // Activate scripts
    if (prefs.analytics) {
        console.log('Initializing Analytics...');
        if (marketingSettings?.googleAnalyticsId) {
            // Google Analytics
            if (!document.getElementById('ga-script')) {
                const script = document.createElement('script');
                script.id = 'ga-script';
                script.async = true;
                script.src = `https://www.googletagmanager.com/gtag/js?id=${marketingSettings.googleAnalyticsId}`;
                document.head.appendChild(script);

                const inlineScript = document.createElement('script');
                inlineScript.id = 'ga-inline';
                inlineScript.innerHTML = `
                    window.dataLayer = window.dataLayer || [];
                    function gtag(){dataLayer.push(arguments);}
                    gtag('js', new Date());
                    gtag('config', '${marketingSettings.googleAnalyticsId}');
                `;
                document.head.appendChild(inlineScript);
            }
        }
        if (marketingSettings?.gtmId) {
             // Google Tag Manager
             if (!document.getElementById('gtm-script')) {
                const script = document.createElement('script');
                script.id = 'gtm-script';
                script.innerHTML = `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
                new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
                j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
                'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
                })(window,document,'script','dataLayer','${marketingSettings.gtmId}');`;
                document.head.appendChild(script);
             }
        }
    } else {
        console.log('Disabling Analytics...');
    }

    if (prefs.marketing) {
        console.log('Initializing Marketing...');
        if (marketingSettings?.fbPixelId) {
            // Facebook Pixel
            if (!document.getElementById('fb-pixel')) {
                const script = document.createElement('script');
                script.id = 'fb-pixel';
                script.innerHTML = `
                !function(f,b,e,v,n,t,s)
                {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
                n.callMethod.apply(n,arguments):n.queue.push(arguments)};
                if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
                n.queue=[];t=b.createElement(e);t.async=!0;
                t.src=v;s=b.getElementsByTagName(e)[0];
                s.parentNode.insertBefore(t,s)}(window, document,'script',
                'https://connect.facebook.net/en_US/fbevents.js');
                fbq('init', '${marketingSettings.fbPixelId}');
                fbq('track', 'PageView');
                `;
                document.head.appendChild(script);
            }
        }
    } else {
        console.log('Disabling Marketing...');
    }
  };

  useEffect(() => {
    const consent = localStorage.getItem('cookieConsent');
    if (!consent) {
      // Small delay for animation
      setTimeout(() => setIsVisible(true), 1000);
    } else {
        // Load saved preferences
        let currentPrefs = preferences;
        if (consent === 'custom') {
            try {
                const savedPrefs = JSON.parse(localStorage.getItem('cookiePreferences') || '{}');
                currentPrefs = { ...preferences, ...savedPrefs };
                setPreferences(currentPrefs);
            } catch (e) {
                console.error('Failed to parse cookie preferences', e);
            }
        } else if (consent === 'rejected') {
             currentPrefs = { essential: true, analytics: false, marketing: false };
             setPreferences(currentPrefs);
        }
        // Activate scripts on load
        activateScripts(currentPrefs);
    }

    const handleOpenSettings = () => {
      console.log('CookieConsent: Opening settings via event');
      setIsVisible(true);
      setShowPreferences(true);
    };

    window.addEventListener('openCookieSettings', handleOpenSettings);
    return () => window.removeEventListener('openCookieSettings', handleOpenSettings);
  }, [marketingSettings]);

  const saveConsent = async (type: 'accepted' | 'rejected' | 'custom', prefs: typeof preferences) => {
    localStorage.setItem('cookieConsent', type);
    localStorage.setItem('cookiePreferences', JSON.stringify(prefs));
    
    // Generate or retrieve consent ID
    let consentId = localStorage.getItem('consentId');
    if (!consentId) {
        consentId = crypto.randomUUID();
        localStorage.setItem('consentId', consentId);
    }

    // Log to server
    await logCookieConsent({
      consentType: type === 'accepted' ? 'all' : type === 'rejected' ? 'rejected' : 'custom',
      preferences: prefs,
      triggerAction: 'banner_action',
      sessionId: consentId
    });

    // Activate scripts
    activateScripts(prefs);

    setIsVisible(false);
    window.dispatchEvent(new Event('cookieConsentUpdated'));
  };

  const handleAccept = () => {
    const prefs = { essential: true, analytics: true, marketing: true };
    setPreferences(prefs);
    saveConsent('accepted', prefs);
  };

  const handleReject = () => {
    const prefs = { essential: true, analytics: false, marketing: false };
    setPreferences(prefs);
    saveConsent('rejected', prefs);
  };

  const handleSavePreferences = () => {
    saveConsent('custom', preferences);
    setShowPreferences(false);
  };

  return (
    <>
      <div 
        className={cn(
          "fixed bottom-0 left-0 right-0 bg-white border-t-2 border-ivy-primary shadow-[0_-4px_24px_rgba(0,0,0,0.12)] z-[9999] transition-transform duration-500 ease-[cubic-bezier(0.4,0,0.2,1)]",
          isVisible && !showPreferences ? "translate-y-0" : "translate-y-full"
        )}
      >
        <div className="container mx-auto max-w-[1400px] px-4 py-4 md:px-6 md:py-8">
          <div className="flex flex-col lg:flex-row items-center gap-4 lg:gap-8">
            {/* Icon */}
            <div className="hidden md:flex w-14 h-14 rounded-full bg-[#0ABAB5]/10 items-center justify-center shrink-0">
              <Cookie className="w-8 h-8 text-ivy-primary" />
            </div>

            {/* Text */}
            <div className="flex-1 text-center lg:text-left">
              <h3 className="font-montserrat font-bold text-base md:text-lg text-ivy-text-primary mb-1 md:mb-2 flex items-center justify-center lg:justify-start gap-2">
                <Cookie className="w-5 h-5 text-ivy-primary md:hidden" />
                Chúng Tôi Sử Dụng Cookies
              </h3>
              <p className="text-xs md:text-sm text-gray-600 leading-relaxed max-w-3xl">
                Để cải thiện trải nghiệm của bạn trên website. Chúng tôi sử dụng cookies 
                để phân tích lưu lượng truy cập và cá nhân hóa nội dung.
                <a href="/privacy-policy" className="text-ivy-primary hover:underline ml-1">Xem Chính Sách Cookie</a>.
              </p>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row items-center gap-2 md:gap-3 w-full lg:w-auto shrink-0">
              <div className="grid grid-cols-2 gap-2 w-full sm:flex sm:w-auto">
                  <Button 
                  variant="outline" 
                  onClick={() => setShowPreferences(true)}
                  className="w-full sm:w-auto border-gray-300 text-gray-600 hover:bg-gray-50 hover:text-gray-900 text-xs md:text-sm h-9 md:h-10"
                  >
                  Tùy Chỉnh
                  </Button>
                  <Button 
                  variant="outline"
                  onClick={handleReject}
                  className="w-full sm:w-auto border-gray-300 text-gray-600 hover:bg-red-50 hover:text-red-600 hover:border-red-200 text-xs md:text-sm h-9 md:h-10"
                  >
                  Từ Chối
                  </Button>
              </div>
              <Button 
                onClick={handleAccept}
                className="w-full sm:w-auto bg-ivy-primary hover:bg-ivy-primary-hover text-white shadow-lg shadow-ivy-primary/20 text-xs md:text-sm h-9 md:h-10"
              >
                Chấp Nhận Tất Cả
              </Button>
            </div>
          </div>
        </div>
      </div>

      <Dialog open={showPreferences} onOpenChange={(open) => {
        setShowPreferences(open);
        if (!open && !localStorage.getItem('cookieConsent')) {
            // If closing without saving and no consent yet, show banner again
            setIsVisible(true);
        }
      }}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle className="font-playfair text-2xl text-ivy-primary">Tùy Chỉnh Cookies</DialogTitle>
            <DialogDescription>
              Quản lý cài đặt cookie của bạn. Bạn có thể bật hoặc tắt các loại cookie khác nhau bên dưới.
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-6 py-4">
            {/* Essential */}
            <div className="flex items-start space-x-4">
                <div className="mt-1">
                    <Shield className="h-5 w-5 text-ivy-primary" />
                </div>
                <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between">
                        <Label htmlFor="essential" className="font-medium text-base">Thiết yếu (Bắt buộc)</Label>
                        <Switch id="essential" checked={true} disabled />
                    </div>
                    <p className="text-sm text-gray-500">
                        Những cookie này là cần thiết để website hoạt động và không thể tắt.
                    </p>
                </div>
            </div>

            {/* Analytics */}
            <div className="flex items-start space-x-4">
                <div className="mt-1">
                    <BarChart className="h-5 w-5 text-ivy-primary" />
                </div>
                <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between">
                        <Label htmlFor="analytics" className="font-medium text-base">Phân tích & Thống kê</Label>
                        <Switch 
                            id="analytics" 
                            checked={preferences.analytics} 
                            onCheckedChange={(checked) => setPreferences(prev => ({ ...prev, analytics: checked }))}
                        />
                    </div>
                    <p className="text-sm text-gray-500">
                        Giúp chúng tôi hiểu cách bạn tương tác với website để cải thiện trải nghiệm người dùng.
                    </p>
                </div>
            </div>

            {/* Marketing */}
            <div className="flex items-start space-x-4">
                <div className="mt-1">
                    <Megaphone className="h-5 w-5 text-ivy-primary" />
                </div>
                <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between">
                        <Label htmlFor="marketing" className="font-medium text-base">Tiếp thị & Quảng cáo</Label>
                        <Switch 
                            id="marketing" 
                            checked={preferences.marketing} 
                            onCheckedChange={(checked) => setPreferences(prev => ({ ...prev, marketing: checked }))}
                        />
                    </div>
                    <p className="text-sm text-gray-500">
                        Được sử dụng để hiển thị quảng cáo phù hợp với sở thích của bạn.
                    </p>
                </div>
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setShowPreferences(false)}>Hủy</Button>
            <Button onClick={handleSavePreferences} className="bg-ivy-primary hover:bg-ivy-primary-hover text-white">Lưu Cài Đặt</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
