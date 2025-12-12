'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, Package } from 'lucide-react';

interface TrackOrderBlockProps {
  heading?: string;
  description?: string;
}

export const TrackOrderBlock: React.FC<TrackOrderBlockProps> = ({ heading, description }) => {
  const [orderId, setOrderId] = useState('');

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    // Implement tracking logic or redirect
    window.location.href = `/track-order?id=${orderId}`;
  };

  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4">
        <div className="max-w-xl mx-auto text-center">
          <div className="w-16 h-16 bg-ivy-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <Package className="w-8 h-8 text-ivy-primary" />
          </div>
          
          {heading && (
            <h2 className="text-3xl font-playfair font-bold text-ivy-ink mb-4">
              {heading}
            </h2>
          )}
          
          {description && (
            <p className="text-gray-500 font-futura mb-8">
              {description}
            </p>
          )}

          <form onSubmit={handleTrack} className="relative">
            <Input
              type="text"
              placeholder="Enter your Order ID (e.g., ORD-12345)"
              className="w-full pl-12 pr-4 py-6 rounded-full border-gray-200 focus:border-ivy-primary focus:ring-ivy-primary/20 text-lg"
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
            />
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-6 h-6" />
            <Button 
              type="submit" 
              className="absolute right-2 top-2 bottom-2 rounded-full px-6 bg-ivy-primary hover:bg-ivy-primary/90"
            >
              Track
            </Button>
          </form>
        </div>
      </div>
    </section>
  );
};
