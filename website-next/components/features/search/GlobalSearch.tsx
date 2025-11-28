'use client';

import { useState, useEffect, useRef } from 'react';
import { Search, X, ArrowRight, Clock, TrendingUp } from 'lucide-react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/components/features/language/LanguageContext';
import { useUI } from '@/components/providers/UIContext';
import { cn } from '@/lib/utils';

interface GlobalSearchProps {
  isOpen: boolean;
  onClose: () => void;
}

export function GlobalSearch({ isOpen, onClose }: GlobalSearchProps) {
  const [query, setQuery] = useState('');
  const { t } = useLanguage();
  const { toggleSearch } = useUI();
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        toggleSearch();
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, toggleSearch, onClose]);

  // Mock data based on original HTML structure
  const popularServices = [
    'Trị mụn chuẩn y khoa',
    'Trẻ hóa da Hifu',
    'Tắm trắng phi thuyền',
    'Massage body đá nóng'
  ];

  const recentSearches = [
    'Triệt lông vĩnh viễn',
    'Chăm sóc da mặt'
  ];

  // Mock search results
  const results = query.length > 1 ? [
    { id: 1, title: 'Trị liệu da mặt chuyên sâu', type: 'Service', url: '/services/facial-care' },
    { id: 2, title: 'Massage thư giãn toàn thân', type: 'Service', url: '/services/body-care' },
    { id: 3, title: 'Cách chăm sóc da mùa đông', type: 'Blog', url: '/blog/winter-skincare' },
  ] : [];

  return (
    <div 
      className={cn(
        "fixed inset-0 z-[9999] flex items-start justify-center pt-[15vh] transition-opacity duration-200",
        isOpen ? "opacity-100 visible" : "opacity-0 invisible pointer-events-none"
      )}
    >
      {/* Overlay */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Search Container */}
      <div className={cn(
        "relative w-full max-w-3xl bg-white rounded-xl shadow-2xl overflow-hidden transform transition-all duration-300",
        isOpen ? "scale-100 translate-y-0" : "scale-95 translate-y-4"
      )}>
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors z-10"
        >
          <X className="w-6 h-6" />
        </button>

        {/* Search Input */}
        <div className="p-6 border-b border-gray-100 flex items-center gap-4">
          <Search className="w-6 h-6 text-ivy-primary" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('search_placeholder') || "Tìm kiếm dịch vụ, sản phẩm, bài viết..."}
            className="flex-1 text-xl font-medium placeholder:text-gray-300 border-none outline-none bg-transparent"
          />
          <div className="hidden md:flex items-center gap-1 px-2 py-1 bg-gray-100 rounded text-xs text-gray-500 font-medium">
            <span>ESC</span>
          </div>
        </div>

        {/* Search Content */}
        <div className="p-6 min-h-[400px] max-h-[70vh] overflow-y-auto bg-gray-50/30">
          {query.length === 0 ? (
            <div className="space-y-8">
              {/* Popular Services */}
              <div className="space-y-4">
                <h3 className="flex items-center gap-2 text-sm font-bold text-gray-400 uppercase tracking-wider">
                  <TrendingUp className="w-4 h-4" />
                  Dịch vụ phổ biến
                </h3>
                <div className="flex flex-wrap gap-2">
                  {popularServices.map((service, index) => (
                    <button
                      key={index}
                      onClick={() => setQuery(service)}
                      className="px-4 py-2 bg-white border border-gray-200 rounded-full text-sm text-gray-600 hover:border-ivy-primary hover:text-ivy-primary hover:shadow-sm transition-all"
                    >
                      {service}
                    </button>
                  ))}
                </div>
              </div>

              {/* Recent Searches */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="flex items-center gap-2 text-sm font-bold text-gray-400 uppercase tracking-wider">
                    <Clock className="w-4 h-4" />
                    Tìm kiếm gần đây
                  </h3>
                  <button className="text-xs text-gray-400 hover:text-red-500 transition-colors">
                    Xóa lịch sử
                  </button>
                </div>
                <div className="space-y-2">
                  {recentSearches.map((item, index) => (
                    <button
                      key={index}
                      onClick={() => setQuery(item)}
                      className="flex items-center w-full p-3 bg-white rounded-lg hover:bg-gray-50 transition-colors group text-left"
                    >
                      <Clock className="w-4 h-4 text-gray-300 mr-3 group-hover:text-ivy-primary" />
                      <span className="text-gray-600 group-hover:text-gray-900">{item}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            /* Search Results */
            <div className="space-y-6">
              <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider">
                Kết quả cho "{query}"
              </h3>
              
              {results.length > 0 ? (
                <div className="space-y-2">
                  {results.map((result) => (
                    <a
                      key={result.id}
                      href={result.url}
                      className="flex items-center justify-between p-4 bg-white rounded-xl border border-gray-100 hover:border-ivy-primary hover:shadow-md transition-all group"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-lg bg-ivy-primary/10 flex items-center justify-center text-ivy-primary">
                          <Search className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900 group-hover:text-ivy-primary transition-colors">
                            {result.title}
                          </h4>
                          <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
                            {result.type}
                          </span>
                        </div>
                      </div>
                      <ArrowRight className="w-5 h-5 text-gray-300 group-hover:text-ivy-primary transform group-hover:translate-x-1 transition-all" />
                    </a>
                  ))}
                </div>
              ) : (
                /* Empty State */
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                    <Search className="w-8 h-8 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Không tìm thấy kết quả
                  </h3>
                  <p className="text-gray-500 max-w-xs">
                    Chúng tôi không tìm thấy kết quả nào cho "{query}". Vui lòng thử từ khóa khác.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Hints */}
        <div className="px-6 py-3 bg-gray-50 border-t border-gray-100 flex items-center gap-6 text-xs text-gray-400">
          <div className="flex items-center gap-2">
            <kbd className="px-1.5 py-0.5 bg-white border border-gray-200 rounded text-[10px] font-sans">↑</kbd>
            <kbd className="px-1.5 py-0.5 bg-white border border-gray-200 rounded text-[10px] font-sans">↓</kbd>
            <span>để di chuyển</span>
          </div>
          <div className="flex items-center gap-2">
            <kbd className="px-1.5 py-0.5 bg-white border border-gray-200 rounded text-[10px] font-sans">↵</kbd>
            <span>để chọn</span>
          </div>
          <div className="flex items-center gap-2">
            <kbd className="px-1.5 py-0.5 bg-white border border-gray-200 rounded text-[10px] font-sans">ESC</kbd>
            <span>để đóng</span>
          </div>
        </div>
      </div>
    </div>
  );
}
