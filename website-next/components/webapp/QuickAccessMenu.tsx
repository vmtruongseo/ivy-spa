'use client'

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from "@/components/ui/button";
import * as LucideIcons from "lucide-react";
import {
    LayoutGrid,
    X,
    ChevronDown,
} from "lucide-react";

interface QuickMenuItem {
    label: string;
    href: string;
    icon: string; // Icon name from lucide
    description?: string;
}

interface QuickMenuCategory {
    id: string;
    label: string;
    color: string;
    items: QuickMenuItem[];
}

interface QuickAccessMenuProps {
    // CMS menu data (optional - will fallback to defaults)
    cmsData?: {
        operations?: QuickMenuItem[];
        management?: QuickMenuItem[];
        marketing?: QuickMenuItem[];
        support?: QuickMenuItem[];
    };
}

// Default menu items when CMS data not available
const DEFAULT_ITEMS: Record<string, QuickMenuItem[]> = {
    operations: [
        { label: "Calendar", href: "/webapp/calendar", icon: "Calendar", description: "View and manage appointments" },
        { label: "POS", href: "/webapp/pos", icon: "ShoppingBag", description: "Point of Sale" },
        { label: "Consent Forms", href: "/webapp/operations/consent-forms", icon: "FileSignature", description: "Medical consent forms" },
    ],
    management: [
        { label: "Services", href: "/webapp/services", icon: "Sparkles", description: "Manage services catalog" },
        { label: "Staff", href: "/webapp/staff", icon: "Users", description: "Manage staff members" },
        { label: "Clients", href: "/webapp/customers", icon: "UserCheck", description: "Customer management" },
        { label: "Sales", href: "/webapp/finance", icon: "DollarSign", description: "Sales and finance" },
        { label: "Product Inventory", href: "/webapp/inventory", icon: "Package", description: "Manage product stock" },
    ],
    marketing: [
        { label: "Gift Cards", href: "/webapp/marketing?tab=vouchers", icon: "Gift", description: "Gift card management" },
        { label: "Coupons & Vouchers", href: "/webapp/marketing?tab=coupons", icon: "Ticket", description: "Promotions and discounts" },
        { label: "Email Marketing", href: "/webapp/marketing?tab=campaigns", icon: "Mail", description: "Email campaigns" },
    ],
    support: [
        { label: "Inbox", href: "/webapp/support/inbox", icon: "Inbox", description: "Messages and notifications" },
        { label: "AI Chat", href: "/webapp/ai/chat", icon: "MessageSquare", description: "AI Assistant" },
    ],
};

const CATEGORIES: { id: keyof typeof DEFAULT_ITEMS; label: string; color: string }[] = [
    { id: 'operations', label: 'Operations', color: 'bg-blue-500' },
    { id: 'management', label: 'Management', color: 'bg-emerald-500' },
    { id: 'marketing', label: 'Marketing', color: 'bg-purple-500' },
    { id: 'support', label: 'Support', color: 'bg-amber-500' },
];

// Dynamic icon component
const DynamicIcon = ({ name, className }: { name: string; className?: string }) => {
    const IconComponent = (LucideIcons as Record<string, any>)[name];
    if (!IconComponent) {
        return <LucideIcons.Circle className={className} />;
    }
    return <IconComponent className={className} />;
};

export function QuickAccessMenu({ cmsData }: QuickAccessMenuProps) {
    const pathname = usePathname();
    const [isOpen, setIsOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);
    const buttonRef = useRef<HTMLButtonElement>(null);

    // Merge CMS data with defaults
    const menuData: Record<string, QuickMenuItem[]> = {
        operations: cmsData?.operations || DEFAULT_ITEMS.operations,
        management: cmsData?.management || DEFAULT_ITEMS.management,
        marketing: cmsData?.marketing || DEFAULT_ITEMS.marketing,
        support: cmsData?.support || DEFAULT_ITEMS.support,
    };

    const totalItems = Object.values(menuData).flat().length;

    // Close on outside click
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                menuRef.current &&
                buttonRef.current &&
                !menuRef.current.contains(event.target as Node) &&
                !buttonRef.current.contains(event.target as Node)
            ) {
                setIsOpen(false);
            }
        };

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isOpen]);

    // Close on escape
    useEffect(() => {
        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setIsOpen(false);
            }
        };

        if (isOpen) {
            document.addEventListener('keydown', handleEscape);
        }

        return () => {
            document.removeEventListener('keydown', handleEscape);
        };
    }, [isOpen]);

    // Close on navigation
    useEffect(() => {
        setIsOpen(false);
    }, [pathname]);

    return (
        <div className="relative">
            <Button
                ref={buttonRef}
                variant="ghost"
                size="sm"
                className={cn(
                    "gap-2 text-gray-600 hover:text-ivy-primary hover:bg-ivy-primary/10 transition-colors",
                    isOpen && "bg-ivy-primary/10 text-ivy-primary"
                )}
                onClick={() => setIsOpen(!isOpen)}
            >
                <LayoutGrid className="h-4 w-4" />
                <span className="hidden sm:inline font-medium">Quick Access</span>
                <ChevronDown className={cn(
                    "h-3 w-3 transition-transform duration-200",
                    isOpen && "rotate-180"
                )} />
            </Button>

            {/* Mega Menu Overlay */}
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <div className="fixed inset-0 bg-black/20 z-40" onClick={() => setIsOpen(false)} />

                    {/* Mega Menu */}
                    <div
                        ref={menuRef}
                        className="fixed left-0 right-0 top-[64px] z-50 bg-white dark:bg-gray-900 border-b shadow-xl animate-in slide-in-from-top-2 duration-200 max-h-[calc(100vh-64px)] overflow-y-auto"
                    >
                        <div className="container mx-auto px-4 py-4 md:py-6 max-w-7xl">
                            {/* Header */}
                            <div className="flex items-center justify-between mb-4 md:mb-6">
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                        Quick Access Menu
                                    </h3>
                                    <p className="text-sm text-muted-foreground">
                                        Navigate to frequently used modules
                                    </p>
                                </div>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8"
                                    onClick={() => setIsOpen(false)}
                                >
                                    <X className="h-4 w-4" />
                                </Button>
                            </div>

                            {/* Grid Layout */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                                {CATEGORIES.map((category) => (
                                    <div key={category.id} className="space-y-3">
                                        {/* Category Header */}
                                        <div className="flex items-center gap-2 sticky top-0 bg-white dark:bg-gray-900 z-10 py-1">
                                            <div className={cn("w-2 h-2 rounded-full", category.color)} />
                                            <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                                                {category.label}
                                            </h4>
                                        </div>

                                        {/* Category Items */}
                                        <div className="space-y-1">
                                            {menuData[category.id]?.map((item) => {
                                                const isActive = pathname.startsWith(item.href.split('?')[0]);

                                                return (
                                                    <Link
                                                        key={item.href}
                                                        href={item.href}
                                                        onClick={() => setIsOpen(false)}
                                                        className={cn(
                                                            "flex items-center gap-3 p-3 rounded-lg transition-all duration-200",
                                                            "hover:bg-gray-100 dark:hover:bg-gray-800",
                                                            isActive && "bg-ivy-primary/10 border border-ivy-primary/20",
                                                            "active:scale-[0.98]"
                                                        )}
                                                    >
                                                        <div className={cn(
                                                            "p-2 rounded-lg shrink-0",
                                                            isActive
                                                                ? "bg-ivy-primary text-white"
                                                                : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400"
                                                        )}>
                                                            <DynamicIcon name={item.icon} className="h-4 w-4" />
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <p className={cn(
                                                                "text-sm font-medium truncate",
                                                                isActive ? "text-ivy-primary" : "text-gray-900 dark:text-white"
                                                            )}>
                                                                {item.label}
                                                            </p>
                                                            {item.description && (
                                                                <p className="text-xs text-muted-foreground truncate">
                                                                    {item.description}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </Link>
                                                );
                                            })}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Footer */}
                            <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
                                <div className="flex flex-col sm:flex-row items-center justify-between text-xs text-muted-foreground gap-2">
                                    <span className="hidden sm:inline">Press <kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-800 rounded">ESC</kbd> to close</span>
                                    <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-start">
                                        <span>{totalItems} shortcuts available</span>
                                        <Link
                                            href="/webapp/content/menus"
                                            className="text-ivy-primary hover:underline"
                                            onClick={() => setIsOpen(false)}
                                        >
                                            Manage Menu
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}

export default QuickAccessMenu;
