"use client";

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/components/features/language/LanguageContext';

interface Partner {
  id: string;
  name: string;
  logo: {
    url: string;
    alt: string;
    width: number;
    height: number;
  } | string;
  website?: string;
}

export function PartnersCarousel() {
  const { language } = useLanguage();
  const [partners, setPartners] = useState<Partner[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchPartners() {
      try {
        const response = await fetch('/api/partners?limit=100&sort=order');
        if (!response.ok) throw new Error('Failed to fetch partners');
        const data = await response.json();
        setPartners(data.docs || []);
      } catch (error) {
        console.error('Error loading partners:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchPartners();
  }, []);

  if (loading) return <div className="h-16 animate-pulse bg-gray-200/10 rounded w-full"></div>;
  if (partners.length === 0) return null;

  // Duplicate partners for infinite scroll effect if there are enough items
  const displayPartners = partners.length > 4 ? [...partners, ...partners] : partners;
  const isScrollable = partners.length > 4;

  return (
    <div className="w-full overflow-hidden group relative">
      <style jsx>{`
        @keyframes scroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-scroll {
          animation: scroll 30s linear infinite;
        }
        .group:hover .animate-scroll {
          animation-play-state: paused;
        }
      `}</style>
      
      <div 
        className={cn(
          "flex items-center gap-12",
          isScrollable ? "animate-scroll w-max" : "justify-center flex-wrap w-full"
        )}
      >
        {displayPartners.map((partner, index) => {
           const logoUrl = typeof partner.logo === 'object' ? partner.logo.url : '';
           
           return (
            <a 
              key={`${partner.id}-${index}`}
              href={partner.website || '#'}
              target={partner.website ? "_blank" : undefined}
              rel="noopener noreferrer"
              className="relative flex items-center justify-center h-12 w-32 transition-all duration-300 opacity-50 hover:opacity-100 grayscale hover:grayscale-0 dark:brightness-0 dark:invert"
              title={partner.name}
            >
              {logoUrl ? (
                <Image
                  src={logoUrl}
                  alt={partner.name}
                  fill
                  className="object-contain" 
                />
              ) : (
                <span className="text-sm font-medium whitespace-nowrap">{partner.name}</span>
              )}
            </a>
          );
        })}
      </div>
    </div>
  );
}
