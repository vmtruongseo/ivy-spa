"use client"

import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  LayoutDashboard,
  Calendar,
  ShoppingBag,
  Users,
  Settings,
  Package,
  DollarSign,
  ClipboardList,
  UserCog,
  UserCheck,
  User,
  List,
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Menu,
  Coins,
  Megaphone,
  BarChart,
  Clock,
  MessageSquare,
  Ticket,
  Bot,
  Activity,
  Database,
  Zap,
  History,
  MessageSquareMore,
  Search,
  Sparkles,
  Tag,
  Layers
} from "lucide-react"
import { ScrollArea } from "@/components/ui/scroll-area"
import PushNotificationBell from "@/components/PushNotificationBell"
import { preload } from 'swr'
import { useLanguage } from "@/components/features/language/LanguageContext"
import { ThemeToggle } from "@/components/ui/theme-toggle"
import { LanguageSwitcher } from "@/components/ui/language-switcher"
import { useSidebar } from "./SidebarProvider"
import { RoleSwitcher } from "./RoleSwitcher"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

const fetcher = (url: string) => fetch(url).then((res) => res.json());

interface SidebarProps {
  userRoles: string[]
  moduleConfig?: any
}

type MenuItem = {
  label: string
  href: string
  icon: any
  roles: string[]
  exact?: boolean
  module?: string
}

type MenuSection = {
  title?: string
  items: MenuItem[]
}

const MENU_ITEMS: MenuSection[] = [
  {
    items: [
      { label: "Dashboard", href: "/webapp/dashboard", icon: LayoutDashboard, roles: ['all'], exact: true },
      { label: "Reports", href: "/webapp/reports/analytics", icon: BarChart, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'], module: 'enableAnalytics' },
      { label: "Calendar", href: "/webapp/calendar", icon: Calendar, roles: ['all'] },
    ]
  },
  {
    title: "Operations",
    items: [
      { label: "POS", href: "/webapp/pos", icon: ShoppingBag, roles: ['super-manager', 'branch-manager', 'receptionist', 'admin', 'super-admin'] },
      { label: "Bookings", href: "/webapp/bookings", icon: List, roles: ['super-manager', 'branch-manager', 'receptionist', 'admin', 'super-admin'] },
      { label: "Orders", href: "/webapp/orders", icon: ClipboardList, roles: ['super-manager', 'branch-manager', 'receptionist', 'admin', 'super-admin'] },
      { label: "Check-in", href: "/webapp/checkin/quick", icon: UserCheck, roles: ['super-manager', 'branch-manager', 'receptionist', 'admin', 'super-admin'] },
      { label: "My Attendance", href: "/webapp/staff/attendance", icon: Clock, roles: ['doctor', 'nurse', 'therapist', 'staff', 'receptionist', 'branch-manager', 'super-manager', 'admin', 'super-admin'], module: 'enableHr' },
      { label: "My Tasks", href: "/webapp/my-tasks", icon: ClipboardList, roles: ['doctor', 'nurse', 'therapist', 'staff'] },
      { label: "My Earnings", href: "/webapp/my-earnings", icon: Coins, roles: ['doctor', 'nurse', 'therapist', 'staff'] },
    ]
  },
  {
    title: "Catalog",
    items: [
      { label: "Services", href: "/webapp/services", icon: Sparkles, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'] },
      { label: "Products", href: "/webapp/products", icon: Tag, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'] },
      { label: "Packages", href: "/webapp/services/packages", icon: Layers, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'] },
    ]
  },
  {
    title: "Management",
    items: [
      { label: "Customers", href: "/webapp/customers", icon: Users, roles: ['all'] },
      { label: "Staff & HR", href: "/webapp/staff", icon: BadgeCheck, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'], module: 'enableHr' },
      { label: "Inventory", href: "/webapp/inventory", icon: Package, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'], module: 'enableInventory' },
      { label: "Finance", href: "/webapp/finance", icon: DollarSign, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'] },
      { label: "Commission", href: "/webapp/commission", icon: Coins, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'], module: 'enableHr' },
      { label: "Tip Payouts", href: "/webapp/tips", icon: Coins, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'] },
      { label: "Marketing", href: "/webapp/marketing", icon: Megaphone, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'], module: 'enableMarketing' },
    ]
  },
  {
    title: "AI & Automation",
    items: [
      { label: "AI Chat", href: "/webapp/ai/chat", icon: Bot, roles: ['all'], module: 'enableAiAssistant' },
      { label: "Provider Health", href: "/webapp/ai/provider-dashboard", icon: Activity, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'], module: 'enableAiAssistant' },
      { label: "AI Settings", href: "/webapp/settings/ai-assistant", icon: Settings, roles: ['super-manager', 'admin', 'super-admin'], module: 'enableAiAssistant' },
      { label: "Vector Store", href: "/webapp/ai/vector-store", icon: Database, roles: ['super-manager', 'admin', 'super-admin'], module: 'enableAiAssistant' },
      { label: "Test Failover", href: "/webapp/ai/test-failover", icon: Zap, roles: ['admin', 'super-admin'], module: 'enableAiAssistant' },
      { label: "Sync History", href: "/webapp/ai/sync-history", icon: History, roles: ['super-manager', 'admin', 'super-admin'], module: 'enableAiAssistant' },
    ]
  },
  {
    title: "Support",
    items: [
      { label: "Inbox", href: "/webapp/support/inbox", icon: MessageSquare, roles: ['super-manager', 'branch-manager', 'receptionist', 'admin', 'super-admin'] },
      { label: "Tickets", href: "/webapp/support/kanban", icon: Ticket, roles: ['super-manager', 'branch-manager', 'receptionist', 'admin', 'super-admin'] },
    ]
  },
  {
    title: "System",
    items: [
      { label: "Users", href: "/webapp/users", icon: UserCog, roles: ['super-manager', 'admin', 'super-admin'] },
      { label: "Roles", href: "/webapp/settings/roles", icon: BadgeCheck, roles: ['super-manager', 'admin', 'super-admin'] },
      { label: "Modules", href: "/webapp/modules", icon: Package, roles: ['super-manager', 'admin', 'super-admin'] },
      { label: "Preferences", href: "/webapp/preferences", icon: User, roles: ['all'] },
      { label: "Settings", href: "/webapp/settings", icon: Settings, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'] },
    ]
  }
]

export function Sidebar({ userRoles, moduleConfig }: SidebarProps) {
  const pathname = usePathname()
  const { t } = useLanguage()
  const { isCollapsed, toggleSidebar, isMobileOpen, closeMobileSidebar } = useSidebar()
  
  // State for collapsible sections
  const [openSections, setOpenSections] = useState<string[]>(["Catalog", "Operations", "Management", "AI & Automation", "Support", "System"])

  const toggleSection = (title: string) => {
    setOpenSections(prev => 
      prev.includes(title) 
        ? prev.filter(t => t !== title)
        : [...prev, title]
    )
  }

  const hasRole = (requiredRoles: string[]) => {
    if (requiredRoles.includes('all')) return true
    // Ensure userRoles is an array
    const roles = Array.isArray(userRoles) ? userRoles.map(r => {
      if (typeof r === 'string') return r;
      // @ts-ignore
      return r.slug || r.name || r.id;
    }) : [];
    
    // Grant full access to super-admin and admin
    if (roles.includes('super-admin') || roles.includes('admin')) return true
    return requiredRoles.some(role => roles.includes(role))
  }

  const isModuleEnabled = (moduleName?: string) => {
    if (!moduleName) return true;
    if (!moduleConfig) return true; // Default to true if config not loaded yet
    return moduleConfig[moduleName] === true;
  }

  return (
    <>
      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={closeMobileSidebar}
        />
      )}

      <aside className={cn(
        "fixed md:sticky top-0 z-50 h-screen bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 flex flex-col transition-all duration-300",
        isCollapsed ? "w-16" : "w-64",
        isMobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
      )}>
        {/* Header / Logo */}
        <div className={cn(
          "h-16 flex items-center border-b border-gray-200 dark:border-gray-800",
          isCollapsed ? "justify-center px-2" : "justify-between px-6"
        )}>
           {!isCollapsed ? (
             <div className="relative h-10 w-32">
                <Image 
                  src="/assets/images/logo.svg" 
                  alt="IVY Spa" 
                  fill 
                  className="object-contain object-left"
                  priority
                />
             </div>
           ) : (
             <div className="relative h-8 w-8">
                <Image 
                  src="/assets/images/logo.svg" 
                  alt="IVY Spa" 
                  fill 
                  className="object-contain"
                  priority
                />
             </div>
           )}
           {/* Collapse Toggle (Desktop only) */}
           <Button 
             variant="ghost" 
             size="icon" 
             className={cn("hidden md:flex h-8 w-8", isCollapsed && "w-full")}
             onClick={toggleSidebar}
           >
             {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
           </Button>
        </div>

        <ScrollArea className="flex-1">
          <nav className="p-2 space-y-6">
            {MENU_ITEMS.map((section, i) => {
              const visibleItems = section.items.filter(item => hasRole(item.roles) && isModuleEnabled(item.module))
              if (visibleItems.length === 0) return null

              const isSectionOpen = !section.title || openSections.includes(section.title)

              return (
                <div key={i} className="space-y-2">
                  {section.title && !isCollapsed && (
                    <button 
                      onClick={() => toggleSection(section.title!)}
                      className="w-full flex items-center justify-between px-4 py-1 text-xs font-semibold text-gray-500 uppercase tracking-wider hover:text-gray-700 dark:hover:text-gray-300 transition-colors group"
                    >
                      <span>{t(section.title)}</span>
                      {isSectionOpen ? (
                        <ChevronDown className="h-3 w-3 text-gray-400 group-hover:text-gray-600" />
                      ) : (
                        <ChevronRight className="h-3 w-3 text-gray-400 group-hover:text-gray-600" />
                      )}
                    </button>
                  )}
                  {section.title && isCollapsed && (
                     <div className="h-px bg-gray-200 dark:bg-gray-800 mx-2 my-2" />
                  )}
                  
                  {(isSectionOpen || isCollapsed) && (
                  <div className="space-y-1">
                    {visibleItems.map((item) => {
                      const isActive = item.exact 
                        ? pathname === item.href
                        : pathname.startsWith(item.href)
                      
                      const Icon = item.icon

                      if (isCollapsed) {
                        return (
                          <TooltipProvider key={item.href}>
                            <Tooltip delayDuration={0}>
                              <TooltipTrigger asChild>
                                <Link
                                  href={item.href}
                                  className={cn(
                                    "flex items-center justify-center w-full p-2 rounded-lg transition-colors",
                                    isActive 
                                      ? "bg-ivy-primary/10 text-ivy-primary" 
                                      : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                                  )}
                                >
                                  <Icon className="h-5 w-5" />
                                </Link>
                              </TooltipTrigger>
                              <TooltipContent side="right">
                                {t(item.label)}
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        )
                      }

                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onMouseEnter={() => {
                            if (item.href === '/webapp/pos') {
                              preload('/api/pos/items', fetcher);
                              preload('/api/categories?limit=100', fetcher);
                              preload('/api/staff?limit=100', fetcher);
                            }
                          }}
                          className={cn(
                            "flex items-center gap-3 px-4 py-2 rounded-lg transition-colors text-sm font-medium",
                            isActive 
                              ? "bg-ivy-primary/10 text-ivy-primary" 
                              : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                          )}
                        >
                          <Icon className="h-5 w-5" />
                          <span>{t(item.label)}</span>
                        </Link>
                      )
                    })}
                  </div>
                  )}
                </div>
              )
            })}
          </nav>
        </ScrollArea>

        <div className={cn(
            "border-t border-gray-200 dark:border-gray-800 space-y-4",
            isCollapsed ? "p-2" : "p-4"
        )}>
          {/* Role Switcher - Only in Dev & Expanded */}
          {!isCollapsed && (process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'production') && (
            <RoleSwitcher />
          )}

          <div className={cn("flex items-center gap-2", isCollapsed ? "flex-col" : "justify-between")}>
             <ThemeToggle />
             <LanguageSwitcher />
             <PushNotificationBell />
          </div>
        </div>
      </aside>
    </>
  )
}
