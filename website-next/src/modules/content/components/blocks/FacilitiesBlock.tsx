"use client";

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/components/features/language/LanguageContext';
import { MapPin, Clock, Phone, Mail, Car, Wifi, Coffee, Accessibility, Utensils, Info } from 'lucide-react';
import Image from 'next/image';
import { Media } from '@/payload-types';

// Type definition for populated Location
type LocationDoc = {
    id: string;
    name: string;
    badge?: string;
    badgeType?: 'default' | 'new' | 'latest';
    address?: {
        street?: string;
        city?: string;
        province?: string;
        postalCode?: string;
        country?: string;
        full?: string;
    };
    phone?: string;
    email?: string;
    openingHours?: string; // summary
    hours?: any; // detailed group
    amenities?: {
        icon: 'car' | 'wifi' | 'coffee' | 'accessibility' | 'utensils' | 'info';
        label: string;
    }[];
    gallery?: {
        image: Media | string;
        caption?: string;
    }[];
    image?: Media | string; // Main image
    mainImageCaption?: string;
};

type FacilitiesBlockProps = {
    title?: string;
    description?: string;
    selectedLocations?: LocationDoc[];
};

const iconMap = {
    car: Car,
    wifi: Wifi,
    coffee: Coffee,
    accessibility: Accessibility,
    utensils: Utensils,
    info: Info,
};

// Fallback data if no facilities provided or populated (e.g. dev mode without data)
const fallbackFacilities: any[] = [
    {
        id: 'demo-1',
        name: 'Mississauga',
        fullName: 'Mississauga (Main Location)',
        badge: 'Flagship',
        badgeType: 'default',
        address: { full: '800 Dundas Street E., Unit 101, Mississauga ON' },
        openingHours: '10:00 AM - 7:30 PM (Mon-Fri)',
        phone: '905-232-7899',
        email: 'info@ivyspa.com',
        amenities: [{ label: 'Free Wifi', icon: 'wifi' }, { label: 'Parking', icon: 'car' }],
        image: '/images/placeholder-hero.svg',
        mainImageCaption: 'Welcome to IVY Spa',
        gallery: []
    }
];

export const FacilitiesBlock: React.FC<FacilitiesBlockProps> = ({ title, description, selectedLocations }) => {
    const { language } = useLanguage();

    // In Payload, relationship fields might be IDs if depth is low, or objects if populated.
    // Ideally, we ensure depth is sufficient at the Page level fetching.
    const dataToUse: LocationDoc[] = (selectedLocations && Array.isArray(selectedLocations) && selectedLocations.length > 0 && typeof selectedLocations[0] === 'object')
        ? selectedLocations
        : fallbackFacilities;

    // Ensure activeTab is valid
    const [activeTab, setActiveTab] = useState(dataToUse[0]?.id || '');

    const activeFacility = dataToUse.find(f => f.id === activeTab) || dataToUse[0];

    if (!activeFacility) return null;

    const getImageUrl = (media: Media | string | undefined | null) => {
        if (!media) return '/images/placeholder-hero.svg';
        if (typeof media === 'string') return media;
        return media.url || '/images/placeholder-hero.svg';
    };

    const getGalleryImages = (loc: LocationDoc) => {
        // Main image is 'image' field in Location
        // Grid images come from 'gallery' array in Location
        const main = loc.image;
        const grid = loc.gallery || [];
        return { main, grid };
    };

    const { main, grid } = getGalleryImages(activeFacility);

    return (
        <section className="py-20 bg-spa-body dark:bg-[#1a1d1d] transition-colors duration-300">
            <div className="container mx-auto px-6 max-w-[1280px]">
                {/* Header */}
                <div className="text-center mb-12">
                    <span className="inline-block px-4 py-1.5 bg-[#0ABAB5]/10 rounded-full font-montserrat text-xs md:text-sm font-semibold text-[#0ABAB5] uppercase tracking-widest mb-4">
                        {language === 'vi' ? 'Không Gian Sang Trọng' : 'Luxury Space'}
                    </span>
                    <h2 className="font-playfair text-3xl md:text-[40px] font-bold text-spa-ink dark:text-[#e8e6e3] mb-4">
                        {title || <>{language === 'vi' ? 'Cơ Sở' : 'Facilities'} <span className="text-[#0ABAB5]">Đẳng Cấp</span> {language === 'vi' ? 'Của IVY' : 'Of IVY'}</>}
                    </h2>
                    <p className="font-futura text-base text-[#2B2C28]/70 dark:text-[#e8e6e3]/70 max-w-[700px] mx-auto">
                        {(typeof description === 'string' ? description : '') || (language === 'vi'
                            ? 'Chi nhánh tại Greater Toronto Area với không gian hiện đại, trang thiết bị công nghệ cao.'
                            : 'Branches in Greater Toronto Area with modern space, high-tech equipment.')}
                    </p>
                </div>

                {/* Tabs */}
                <div className="flex flex-wrap justify-center gap-4 mb-12">
                    {dataToUse.map((facility) => (
                        <button
                            key={facility.id}
                            onClick={() => setActiveTab(facility.id)}
                            className={cn(
                                "flex items-center gap-2 px-6 py-3 rounded-xl font-montserrat text-sm font-semibold transition-all duration-300 border-2",
                                activeTab === facility.id
                                    ? "bg-[#0ABAB5] border-[#0ABAB5] text-white shadow-lg shadow-[#0ABAB5]/25"
                                    : "bg-white dark:bg-[#262929] border-[#2B2C28]/10 dark:border-[#e8e6e3]/10 text-[#2B2C28]/70 dark:text-[#e8e6e3]/70 hover:border-[#0ABAB5] hover:text-[#0ABAB5]"
                            )}
                        >
                            <MapPin size={18} />
                            {facility.name}
                        </button>
                    ))}
                </div>

                {/* Content */}
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">

                    {/* Info Card */}
                    <div className="bg-white dark:bg-[#262929] rounded-2xl p-8 md:p-10 shadow-[0_4px_24px_rgba(0,0,0,0.06)] mb-8 md:mb-12">
                        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
                            <h3 className="font-playfair text-2xl md:text-[28px] font-bold text-spa-ink dark:text-[#e8e6e3]">
                                {activeFacility.name}
                            </h3>
                            {activeFacility.badge && (
                                <div className={cn(
                                    "flex items-center gap-1.5 px-4 py-2 rounded-full font-montserrat text-xs font-bold uppercase tracking-wide",
                                    (activeFacility.badgeType === 'default' || !activeFacility.badgeType) && "bg-gradient-to-br from-[#BF9850] to-[#d4a960] text-[#2B2C28]",
                                    activeFacility.badgeType === 'new' && "bg-gradient-to-br from-[#0ABAB5] to-[#1cc8c3] text-[#2B2C28]",
                                    activeFacility.badgeType === 'latest' && "bg-gradient-to-br from-[#4CAF50] to-[#66BB6A] text-white"
                                )}>
                                    <span>{activeFacility.badge}</span>
                                </div>
                            )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                            {activeFacility.address && (
                                <div className="flex items-start gap-3 text-[#2B2C28]/80 dark:text-[#e8e6e3]/80 font-futura text-[15px]">
                                    <MapPin className="text-[#0ABAB5] shrink-0" size={20} />
                                    <span>{typeof activeFacility.address === 'string' ? activeFacility.address : activeFacility.address.full}</span>
                                </div>
                            )}
                            {activeFacility.openingHours && (
                                <div className="flex items-start gap-3 text-[#2B2C28]/80 dark:text-[#e8e6e3]/80 font-futura text-[15px]">
                                    <Clock className="text-[#0ABAB5] shrink-0" size={20} />
                                    <span>{activeFacility.openingHours}</span>
                                </div>
                            )}
                            {activeFacility.phone && (
                                <div className="flex items-start gap-3 text-[#2B2C28]/80 dark:text-[#e8e6e3]/80 font-futura text-[15px]">
                                    <Phone className="text-[#0ABAB5] shrink-0" size={20} />
                                    <span>{activeFacility.phone}</span>
                                </div>
                            )}
                            {activeFacility.email && (
                                <div className="flex items-start gap-3 text-[#2B2C28]/80 dark:text-[#e8e6e3]/80 font-futura text-[15px]">
                                    <Mail className="text-[#0ABAB5] shrink-0" size={20} />
                                    <span>{activeFacility.email}</span>
                                </div>
                            )}
                        </div>

                        {activeFacility.amenities && activeFacility.amenities.length > 0 && (
                            <div className="flex flex-wrap gap-3">
                                {activeFacility.amenities.map((amenity, idx) => {
                                    const IconComponent = iconMap[amenity.icon] || Info;
                                    return (
                                        <div key={idx} className="flex items-center gap-1.5 px-4 py-2 bg-[#0ABAB5]/10 rounded-full font-futura text-[13px] text-[#0ABAB5]">
                                            <IconComponent size={16} />
                                            <span>{amenity.label}</span>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* Gallery */}
                    <div className="grid gap-6">
                        {/* Main Image */}
                        <div className="relative rounded-2xl overflow-hidden h-[300px] md:h-[500px]">
                            <Image
                                src={getImageUrl(main)}
                                alt={activeFacility.name}
                                fill
                                className="object-cover"
                            />
                            {activeFacility.mainImageCaption && (
                                <div className="absolute bottom-0 left-0 right-0 p-5 bg-gradient-to-t from-black/80 to-transparent flex items-center gap-2.5 text-white font-futura text-sm">
                                    <Info size={20} />
                                    <span>{activeFacility.mainImageCaption}</span>
                                </div>
                            )}
                        </div>

                        {/* Grid */}
                        {grid.length > 0 && (
                            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
                                {grid.map((item, idx) => (
                                    <div key={idx} className="relative rounded-xl overflow-hidden h-[150px] md:h-[200px] group cursor-pointer">
                                        <Image
                                            src={getImageUrl(item.image)}
                                            alt={item.caption || 'Gallery Image'}
                                            fill
                                            className="object-cover transition-transform duration-500 group-hover:scale-110"
                                        />
                                        {item.caption && (
                                            <div className="absolute inset-0 bg-[#0ABAB5]/90 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                                <span className="font-montserrat text-sm font-semibold text-[#2B2C28] px-4 text-center">
                                                    {item.caption}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                </div>

            </div>
        </section>
    );
};
