"use client"

import React from 'react'
import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { ChevronLeft, Home, HelpCircle } from 'lucide-react'
import Image from 'next/image'

interface KioskHeaderProps {
    title?: string;
    showBack?: boolean;
    backUrl?: string; // Optional override
    showHome?: boolean;
    className?: string;
}

export default function KioskHeader({
    title,
    showBack = true,
    backUrl,
    showHome = true,
    className
}: KioskHeaderProps) {
    const router = useRouter()

    return (
        <div className={`bg-white px-6 py-4 shadow-sm flex items-center justify-between sticky top-0 z-50 ${className}`}>
            {/* Left: Back Button */}
            <div className="flex items-center gap-4 w-[120px]">
                {showBack && (
                    <Button
                        variant="ghost"
                        onClick={() => backUrl ? router.push(backUrl) : router.back()}
                        className="text-gray-600 hover:text-ivy-primary hover:bg-ivy-primary/5 gap-2"
                    >
                        <ChevronLeft size={24} />
                        <span className="text-lg hidden md:inline">Back</span>
                    </Button>
                )}
            </div>

            {/* Center: Title or Logo */}
            <div className="flex-1 flex justify-center items-center">
                {title ? (
                    <h1 className="text-xl md:text-2xl font-playfair font-bold text-gray-900 truncate max-w-[50vw]">
                        {title}
                    </h1>
                ) : (
                    <div className="relative w-32 h-10">
                        <Image
                            src="/images/SVG/logo-ivy-beauty-spa-2025.svg"
                            alt="IVY Spa"
                            fill
                            className="object-contain"
                            priority
                        />
                    </div>
                )}
            </div>

            {/* Right: Quick Actions */}
            <div className="flex items-center gap-2 w-[120px] justify-end">
                {/* Home Button */}
                {showHome && (
                    <Link href="/kiosk">
                        <Button variant="ghost" size="icon" className="text-gray-600 hover:text-ivy-primary rounded-full h-12 w-12">
                            <Home size={24} />
                        </Button>
                    </Link>
                )}
                {/* Help Button (Always useful in Kiosk) */}
                <Link href="/kiosk/faq">
                    <Button variant="ghost" size="icon" className="text-gray-400 hover:text-orange-500 rounded-full h-12 w-12">
                        <HelpCircle size={24} />
                    </Button>
                </Link>
            </div>
        </div>
    )
}
