'use client';

import { useState, useEffect } from 'react';
import { useInstallPrompt } from '@/hooks/useInstallPrompt';
import { X, Download, Share } from 'lucide-react';

export function InstallPrompt() {
  const { deferredPrompt, isIOS, isStandalone, promptInstall } = useInstallPrompt();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (isStandalone) return;
    
    // Listen for custom event to show prompt
    const handleShowPrompt = () => {
        if (deferredPrompt || isIOS) {
            setIsVisible(true);
        }
    };

    window.addEventListener('ivy-spa:show-install-prompt', handleShowPrompt);

    // Also show automatically after a longer delay (e.g. 30s) if not shown yet? 
    // Or just disable auto-show as per user request "Trigger ... sau khi user booking"
    // Let's keep it manual trigger only for now to be less intrusive, or maybe a very long delay.
    // User request implies specific trigger. I will remove the auto-show for now.
    
    return () => {
        window.removeEventListener('ivy-spa:show-install-prompt', handleShowPrompt);
    };
  }, [deferredPrompt, isIOS, isStandalone]);

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-24 md:bottom-4 left-4 right-4 md:left-4 md:right-auto md:w-96 z-50 animate-in slide-in-from-bottom-4 fade-in">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-4 border border-gray-200 dark:border-gray-700">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="font-playfair font-bold text-lg text-ivy-primary mb-1">
              Install IVY Spa App
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
              {isIOS 
                ? "To install: Tap the Share button below, then select 'Add to Home Screen'."
                : "Thêm thông tin cài đặt để nhận thêm nhiều ưu đãi coupon"}
            </p>
            
            {isIOS ? (
              <button 
                className="flex items-center gap-2 text-sm text-gray-500 bg-gray-50 dark:bg-gray-900 p-2 rounded border border-gray-100 w-full justify-center hover:bg-gray-100 transition-colors"
                onClick={() => {
                  if (navigator.share) {
                    navigator.share({
                      title: 'IVY Spa',
                      url: window.location.href
                    }).catch(() => {}); // Ignore share errors/cancellations
                  }
                }}
              >
                <Share className="w-4 h-4" />
                <span>Chia sẻ</span>
                <span>→</span>
                <span className="font-medium">Thêm vào Màn hình chính</span>
              </button>
            ) : (
              <button
                onClick={promptInstall}
                className="flex items-center gap-2 bg-ivy-primary text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-ivy-primary-dark transition-colors"
              >
                <Download className="w-4 h-4" />
                Cài Đặt Ngay
              </button>
            )}
          </div>
          
          <button 
            onClick={() => setIsVisible(false)}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 p-1"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
