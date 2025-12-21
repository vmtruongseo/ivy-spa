"use client"

import React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { ChevronLeft, Home, HelpCircle, LayoutGrid, UserCheck, CalendarPlus, Users, FileSignature, Info } from 'lucide-react'
import Image from 'next/image'
import { LanguageSwitcher } from '@/components/ui/language-switcher'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useLanguage } from '@/components/features/language/LanguageContext'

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
    const { t } = useLanguage()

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
            <div className="flex items-center gap-2 w-[180px] justify-end">
                {/* Home Button */}
                {showHome && (
                    <Link href="/kiosk">
                        <Button variant="ghost" size="icon" className="text-gray-600 hover:text-ivy-primary rounded-full h-12 w-12">
                            <Home size={24} />
                        </Button>
                    </Link>
                )}

                {/* Language Switcher */}
                <LanguageSwitcher />

                {/* Quick Access Menu */}
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="text-gray-600 hover:text-ivy-primary rounded-full h-12 w-12">
                            <LayoutGrid size={24} />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-64 p-2">
                        <DropdownMenuItem asChild>
                            <Link href="/kiosk/checkin" className="flex items-center gap-3 p-3 cursor-pointer text-lg">
                                <UserCheck size={20} className="text-ivy-primary" />
                                <span>{t('kiosk.menu.checkin', 'Self Check-in')}</span>
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                            <Link href="/kiosk/booking" className="flex items-center gap-3 p-3 cursor-pointer text-lg">
                                <CalendarPlus size={20} className="text-ivy-primary" />
                                <span>{t('kiosk.menu.booking', 'New Booking')}</span>
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                            <Link href="/kiosk/queue" className="flex items-center gap-3 p-3 cursor-pointer text-lg">
                                <Users size={20} className="text-ivy-primary" />
                                <span>{t('kiosk.menu.queue', 'Waiting Queue')}</span>
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                            <Link href="/kiosk/consents" className="flex items-center gap-3 p-3 cursor-pointer text-lg">
                                <FileSignature size={20} className="text-ivy-primary" />
                                <span>{t('kiosk.menu.consents', 'Consent Forms')}</span>
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                            <Link href="/kiosk/instructions" className="flex items-center gap-3 p-3 cursor-pointer text-lg">
                                <Info size={20} className="text-ivy-primary" />
                                <span>{t('kiosk.menu.instructions', 'Instructions')}</span>
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                            <Link href="/kiosk/faq" className="flex items-center gap-3 p-3 cursor-pointer text-lg">
                                <HelpCircle size={20} className="text-ivy-primary" />
                                <span>{t('kiosk.menu.faq', 'Help & FAQ')}</span>
                            </Link>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </div>
    )
}
