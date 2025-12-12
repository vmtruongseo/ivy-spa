"use client";

import React, { useState } from "react";
import { Map, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";

interface ContactMapProps {
  embedUrl?: string;
  title?: string;
}

export default function ContactMap({ 
  embedUrl,
  title = "Bản Đồ Chi Nhánh"
}: ContactMapProps) {
  const [activeBranch, setActiveBranch] = useState<'all' | 'mississauga' | 'northyork' | 'scarborough'>('all');

  const mapUrls = {
    all: 'https://www.google.com/maps/d/u/0/embed?mid=1GVHCW8XWYB582ph6k_Wq1ttb-AKMr5I&ehbc=2E312F',
    mississauga: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2889.4797007767447!2d-79.59678389999999!3d43.596552700000004!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x882b471c27aadd37%3A0x38b5df84e8de4f74!2sIVY%20Beauty%20%26%20Spa!5e0!3m2!1svi!2s!4v1762679324287!5m2!1svi!2s',
    northyork: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2883.549742521709!2d-79.45702779999999!3d43.719905399999995!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x882b333236acafcb%3A0x66ee83b32d40b4ff!2sIVY%20Beauty%20%26%20Spa!5e0!3m2!1svi!2s!4v1762672859423!5m2!1svi!2s',
    scarborough: 'https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d47244078.98147567!2d-151.1757778!3d43.7199054!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x89d4d17004c42ea5%3A0x26049cbbf2c05f94!2sIVY%20Beauty%20%26%20Spa%20Scarborough!5e0!3m2!1svi!2s!4v1762672945313!5m2!1svi!2s'
  };

  return (
    <section className="py-16 md:py-20 lg:py-24 bg-white">
      <div className="container mx-auto px-6">
        <h2 className="font-playfair text-3xl md:text-4xl font-bold text-center text-ivy-ink mb-8 md:mb-10">
          {title}
        </h2>

        <div className="relative w-full h-[400px] md:h-[500px] rounded-2xl overflow-hidden shadow-2xl shadow-gray-200/50 border border-gray-100">
          <iframe 
            src={mapUrls[activeBranch]}
            width="100%" 
            height="100%" 
            style={{ border: 0 }} 
            allowFullScreen 
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="absolute inset-0 w-full h-full"
          ></iframe>

          {/* Map Overlay Controls */}
          <div className="absolute top-4 right-4 md:top-6 md:right-6 bg-white/95 backdrop-blur-sm p-2 md:p-3 rounded-xl shadow-lg border border-gray-100 max-w-[calc(100%-32px)] overflow-x-auto">
            <div className="flex flex-row md:flex-col gap-2">
              <button 
                onClick={() => setActiveBranch('all')}
                className={cn(
                  "flex items-center gap-2 px-3 py-2 md:px-4 md:py-2.5 rounded-lg text-sm font-montserrat font-semibold transition-all whitespace-nowrap",
                  activeBranch === 'all' 
                    ? "bg-ivy-primary text-white shadow-md shadow-ivy-primary/20" 
                    : "bg-white text-gray-600 hover:bg-gray-50 hover:text-ivy-primary border border-gray-100"
                )}
              >
                <Map className="w-4 h-4" />
                <span className="hidden sm:inline">Tất cả</span>
              </button>
              
              <button 
                onClick={() => setActiveBranch('mississauga')}
                className={cn(
                  "flex items-center gap-2 px-3 py-2 md:px-4 md:py-2.5 rounded-lg text-sm font-montserrat font-semibold transition-all whitespace-nowrap",
                  activeBranch === 'mississauga' 
                    ? "bg-ivy-primary text-white shadow-md shadow-ivy-primary/20" 
                    : "bg-white text-gray-600 hover:bg-gray-50 hover:text-ivy-primary border border-gray-100"
                )}
              >
                <MapPin className="w-4 h-4" />
                <span className="hidden sm:inline">Mississauga</span>
              </button>

              <button 
                onClick={() => setActiveBranch('northyork')}
                className={cn(
                  "flex items-center gap-2 px-3 py-2 md:px-4 md:py-2.5 rounded-lg text-sm font-montserrat font-semibold transition-all whitespace-nowrap",
                  activeBranch === 'northyork' 
                    ? "bg-ivy-primary text-white shadow-md shadow-ivy-primary/20" 
                    : "bg-white text-gray-600 hover:bg-gray-50 hover:text-ivy-primary border border-gray-100"
                )}
              >
                <MapPin className="w-4 h-4" />
                <span className="hidden sm:inline">North York</span>
              </button>

              <button 
                onClick={() => setActiveBranch('scarborough')}
                className={cn(
                  "flex items-center gap-2 px-3 py-2 md:px-4 md:py-2.5 rounded-lg text-sm font-montserrat font-semibold transition-all whitespace-nowrap",
                  activeBranch === 'scarborough' 
                    ? "bg-ivy-primary text-white shadow-md shadow-ivy-primary/20" 
                    : "bg-white text-gray-600 hover:bg-gray-50 hover:text-ivy-primary border border-gray-100"
                )}
              >
                <MapPin className="w-4 h-4" />
                <span className="hidden sm:inline">Scarborough</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
