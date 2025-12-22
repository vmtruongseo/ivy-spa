"use client"

import * as React from "react"
import Link from "next/link"
import {
    Calendar,
    Sparkles,
    Users,
    User,
    FileSignature,
    ShoppingCart,
    Package,
    Gift,
    Ticket,
    Mail,
    LayoutGrid,
    FileText
} from "lucide-react"
import { Button } from "@/components/ui/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const quickAccessCategories = [
    {
        name: "Operations",
        items: [
            { label: "Calendar", href: "/webapp/calendar", icon: Calendar, desc: "Schedule appointments" },
            { label: "Service", href: "/webapp/services", icon: Sparkles, desc: "Manage service menu" },
            { label: "Staff", href: "/webapp/staff", icon: Users, desc: "Employee Schedule" },
            { label: "Client", href: "/webapp/customers", icon: User, desc: "Customer Database" },
            { label: "Consent Form", href: "/webapp/operations/consent-forms", icon: FileSignature, desc: "Digital Forms" },
            { label: "Instructions", href: "/webapp/operations/instructions", icon: FileText, desc: "Pre/Post Care" },
            { label: "Product Inventory", href: "/webapp/inventory", icon: Package, desc: "Stock management" },
        ]
    },
    {
        name: "Sales",
        items: [
            { label: "POS", href: "/webapp/pos", icon: ShoppingCart, desc: "Point of Sale" },
            { label: "Gift Cards", href: "/webapp/marketing/gift-cards", icon: Gift, desc: "Sell & Redeem" },
            { label: "Coupons", href: "/webapp/marketing/coupons", icon: Ticket, desc: "Discounts & Vouchers" },
        ]
    },
    {
        name: "Marketing",
        items: [
            { label: "Email Marketing", href: "/webapp/marketing/campaigns", icon: Mail, desc: "Campaigns & Blasts" },
        ]
    }
]

export function QuickAccessMenu() {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" title="Quick Access">
                    <LayoutGrid className="h-5 w-5 text-gray-500 hover:text-ivy-primary" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-[600px] p-4" align="end">
                <DropdownMenuLabel className="mb-4 text-lg font-playfair">Quick Access</DropdownMenuLabel>

                <div className="grid grid-cols-3 gap-6">
                    {quickAccessCategories.map((category) => (
                        <div key={category.name} className="space-y-3">
                            <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider text-[10px]">{category.name}</h4>
                            <div className="grid gap-2">
                                {category.items.map((item) => (
                                    <DropdownMenuItem key={item.label} asChild className="p-2 cursor-pointer items-start focus:bg-accent focus:text-accent-foreground rounded-lg">
                                        <Link href={item.href} className="flex gap-3 h-auto w-full">
                                            <div className="mt-1 p-1.5 bg-primary/10 rounded-md text-primary shrink-0">
                                                <item.icon className="h-4 w-4" />
                                            </div>
                                            <div className="flex flex-col gap-0.5">
                                                <span className="font-medium text-sm leading-none">{item.label}</span>
                                                <span className="text-xs text-muted-foreground line-clamp-1">{item.desc}</span>
                                            </div>
                                        </Link>
                                    </DropdownMenuItem>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
