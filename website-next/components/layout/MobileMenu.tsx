'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronRight, X, Calendar, Phone, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { MENU_CONFIG } from '@/config/menu';
import { cn } from '@/lib/utils';
import { useBooking } from '@/components/features/booking/BookingContext';
import { useLanguage } from '@/components/features/language/LanguageContext';

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

export function MobileMenu({ isOpen, onClose }: MobileMenuProps) {
  const { openBooking } = useBooking();
  const { language } = useLanguage();
  const [expandedItem, setExpandedItem] = useState<string | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedItem(expandedItem === id ? null : id);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
          />

          {/* Menu Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 bottom-0 w-[85%] max-w-[360px] bg-white z-50 lg:hidden flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-white">
              <div className="relative w-32 h-12">
                <Image 
                  src="/assets/images/logo-ivy-beauty-spa-2025.svg" 
                  alt="IVY Beauty & Spa" 
                  fill
                  className="object-contain"
                />
              </div>
              <button 
                onClick={onClose} 
                className="w-11 h-11 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors text-ivy-text-primary"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto py-4">
              <nav className="flex flex-col">
                {MENU_CONFIG.mainNav.map((item) => {
                  const hasSubmenu = item.megamenu && item.megamenu.columns.length > 0;
                  const isExpanded = expandedItem === item.id;

                  return (
                    <div key={item.id} className="border-b border-gray-50 last:border-0">
                      <div className="flex items-center justify-between px-6 py-3">
                        <Link 
                          href={item.href}
                          onClick={() => !hasSubmenu && onClose()}
                          className="flex-1 font-medium text-ivy-text-secondary hover:text-ivy-primary transition-colors"
                        >
                          {item.label[language]}
                        </Link>
                        {hasSubmenu && (
                          <button 
                            onClick={() => toggleExpand(item.id)}
                            className="p-2 text-gray-400 hover:text-ivy-primary"
                          >
                            {isExpanded ? <ChevronDown className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
                          </button>
                        )}
                      </div>

                      {/* Submenu */}
                      <AnimatePresence>
                        {hasSubmenu && isExpanded && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden bg-gray-50"
                          >
                            <div className="px-6 py-2 space-y-4 pb-6">
                              {item.megamenu?.columns.map((column, idx) => {
                                if (column.type === 'featured') {
                                  return (
                                    <div key={idx} className="space-y-2">
                                      {column.items.map((featItem, fIdx) => (
                                        <div key={fIdx}>
                                           <Link 
                                            href={featItem.href}
                                            onClick={onClose}
                                            className="block font-playfair font-bold text-sm text-ivy-primary border-b border-gray-200 pb-1 mb-2"
                                          >
                                            {featItem.title[language]}
                                          </Link>
                                        </div>
                                      ))}
                                    </div>
                                  );
                                }

                                return (
                                <div key={idx} className="space-y-4">
                                  {/* Main Section */}
                                  <div className="space-y-2">
                                    <h4 className="font-playfair font-bold text-sm text-ivy-primary border-b border-gray-200 pb-1 mb-2">
                                      {column.title[language]}
                                    </h4>
                                    <ul className="space-y-2 pl-2 border-l-2 border-gray-200">
                                      {column.items.map((subItem, subIdx) => (
                                        <li key={subIdx}>
                                          <Link 
                                            href={subItem.href}
                                            onClick={onClose}
                                            className="block text-sm text-gray-600 hover:text-ivy-primary py-1"
                                          >
                                            {subItem.label[language]}
                                          </Link>
                                          {subItem.subSections && (
                                            <ul className="pl-4 mt-1 space-y-1 border-l border-gray-300">
                                              {subItem.subSections.map((sub, sIdx) => (
                                                <li key={sIdx}>
                                                  <Link
                                                    href={sub.href}
                                                    onClick={onClose}
                                                    className="block text-xs text-gray-500 hover:text-ivy-primary py-0.5"
                                                  >
                                                    {sub.label[language]}
                                                  </Link>
                                                </li>
                                              ))}
                                            </ul>
                                          )}
                                        </li>
                                      ))}
                                    </ul>
                                  </div>

                                  {/* Sub Sections */}
                                  {column.subSections && column.subSections.map((section, sIdx) => (
                                    <div key={sIdx} className="space-y-2">
                                      <h4 className="font-playfair font-bold text-sm text-ivy-primary border-b border-gray-200 pb-1 mb-2">
                                        {section.title[language]}
                                      </h4>
                                      <ul className="space-y-2 pl-2 border-l-2 border-gray-200">
                                        {section.items.map((subItem, subIdx) => (
                                          <li key={subIdx}>
                                            <Link 
                                              href={subItem.href}
                                              onClick={onClose}
                                              className="block text-sm text-gray-600 hover:text-ivy-primary py-1"
                                            >
                                              {subItem.label[language]}
                                            </Link>
                                          </li>
                                        ))}
                                      </ul>
                                    </div>
                                  ))}
                                </div>
                                );
                              })}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </nav>
            </div>

            {/* Footer Actions */}
            <div className="p-6 border-t border-gray-100 bg-gray-50 space-y-3">
              <Button 
                onClick={() => {
                  openBooking();
                  onClose();
                }}
                className="w-full gap-2 shadow-lg shadow-ivy-primary/20"
              >
                <Calendar className="w-4 h-4" />
                ĐẶT LỊCH NGAY
              </Button>
              
              <div className="grid grid-cols-2 gap-3">
                <Button variant="outline" className="w-full gap-2 text-xs px-2">
                  <Phone className="w-3 h-3" />
                  Hotline
                </Button>
                <Button variant="outline" className="w-full gap-2 text-xs px-2">
                  <MapPin className="w-3 h-3" />
                  Chi Nhánh
                </Button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
