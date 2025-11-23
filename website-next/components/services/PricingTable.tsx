'use client';

import React from 'react';
import { Check, Clock } from 'lucide-react';
import { SERVICES, CATEGORIES } from '@/data/services';
import { formatCurrency } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useBooking } from '@/components/features/booking/BookingContext';

export function PricingTable() {
  const { openBooking } = useBooking();

  return (
    <div className="space-y-12">
      {CATEGORIES.map(category => {
        const categoryServices = SERVICES.filter(s => s.categoryId === category.id);
        
        if (categoryServices.length === 0) return null;

        return (
          <div key={category.id} className="bg-white rounded-sm border border-gray-100 overflow-hidden shadow-sm">
            <div className="bg-gray-50 p-6 border-b border-gray-100 flex items-center justify-between">
              <h3 className="font-playfair text-2xl font-bold text-spa-ink">
                {category.name.vi}
              </h3>
              <div className="text-sm text-gray-500 font-futura hidden md:block">
                {category.description.vi}
              </div>
            </div>
            
            <div className="divide-y divide-gray-100">
              {categoryServices.map(service => (
                <div key={service.id} className="p-6 hover:bg-gray-50 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                      <h4 className="font-montserrat font-semibold text-spa-ink text-lg">
                        {service.name.vi}
                      </h4>
                      {service.isFree && (
                        <span className="bg-spa-primary/10 text-spa-primary text-xs font-bold px-2 py-0.5 rounded-full">
                          MIỄN PHÍ
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 font-futura max-w-2xl">
                      {service.description?.vi}
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-6 md:w-auto w-full justify-between md:justify-end">
                    <div className="flex items-center gap-1 text-sm text-gray-500 whitespace-nowrap">
                      <Clock className="h-4 w-4" />
                      {service.duration} phút
                    </div>
                    
                    <div className="text-right min-w-[120px]">
                      <div className="font-playfair font-bold text-xl text-spa-primary">
                        {service.price === 0 ? 'Liên hệ' : formatCurrency(service.price * 25000)}
                      </div>
                    </div>
                    
                    <Button 
                      size="sm" 
                      className="bg-white border border-spa-ink text-spa-ink hover:bg-spa-ink hover:text-white transition-colors hidden md:flex"
                      onClick={() => openBooking(undefined, service.id)}
                    >
                      Đặt Lịch
                    </Button>
                  </div>
                  
                  <Button 
                    className="w-full md:hidden bg-white border border-spa-ink text-spa-ink hover:bg-spa-ink hover:text-white transition-colors mt-2"
                    onClick={() => openBooking(undefined, service.id)}
                  >
                    Đặt Lịch
                  </Button>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
