'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Service } from '@/types/service';

interface QuickViewContextType {
  isOpen: boolean;
  selectedService: Service | null;
  openQuickView: (service: Service) => void;
  closeQuickView: () => void;
}

const QuickViewContext = createContext<QuickViewContextType | undefined>(undefined);

export function QuickViewProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<Service | null>(null);

  const openQuickView = (service: Service) => {
    setSelectedService(service);
    setIsOpen(true);
  };

  const closeQuickView = () => {
    setIsOpen(false);
    setTimeout(() => setSelectedService(null), 300); // Clear after animation
  };

  return (
    <QuickViewContext.Provider value={{ isOpen, selectedService, openQuickView, closeQuickView }}>
      {children}
    </QuickViewContext.Provider>
  );
}

export function useQuickView() {
  const context = useContext(QuickViewContext);
  if (context === undefined) {
    throw new Error('useQuickView must be used within a QuickViewProvider');
  }
  return context;
}
