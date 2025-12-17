"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  LayoutTemplate,
  File,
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
  ShieldCheck,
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
  Layers,
  FileText,
  Truck,
  Image as ImageIcon,
  Video,
  GalleryHorizontal,
  HelpCircle,
  Handshake,
  ClipboardCheck,
  Mail,
  Receipt,
  Box,
  CalendarOff,
  FileSignature,
  GanttChart,
  Star,
  MapPin,
  FileQuestion,
  BookOpen,
  MessageCircle,
  Crown,
  CreditCard,
  ArrowLeftRight,
  Pill,
  CalendarClock,
  DoorOpen,
  Gift,
  Globe,
  UserPlus,
  Printer,
  Palette,
  FileInput,
  Workflow,
  Share2,
  Target,
  Tablet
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

const ICON_MAP: Record<string, any> = {
  LayoutTemplate, File, LayoutDashboard, Calendar, ShoppingBag, Users, Settings, Package, DollarSign, ClipboardList, UserCog, UserCheck, User, List, BadgeCheck, Menu, Coins, Megaphone, BarChart, Clock, MessageSquare, Ticket, Bot, Activity, Database, Zap, History, MessageSquareMore, Search, Sparkles, Tag, Layers, FileText, Truck, ImageIcon, Video, GalleryHorizontal, HelpCircle, Handshake, ClipboardCheck, Mail, Receipt, Box, CalendarOff, FileSignature, GanttChart, Star, MapPin, FileQuestion, BookOpen, MessageCircle, Crown, CreditCard, ArrowLeftRight, Pill, CalendarClock, DoorOpen, Gift, ShieldCheck, Globe, UserPlus, Printer, Palette, FileInput, Workflow, Share2, Target, Tablet
};

const fetcher = (url: string) => fetch(url).then((res) => res.json());

interface SidebarProps {
  userRoles: string[]
  moduleConfig?: any
  className?: string
}

type MenuItem = {
  label: string
  href: string
  icon: any
  roles: string[]
  exact?: boolean
  module?: string
  pinned?: boolean
}

type MenuSection = {
  title?: string
  items: MenuItem[]
}

const MENU_ITEMS: MenuSection[] = [
  {
    items: [
      { label: "Calendar", href: "/webapp/calendar", icon: Calendar, roles: ['all'], pinned: true },
      { label: "Dashboard", href: "/webapp/dashboard", icon: LayoutDashboard, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'], exact: true },
      { label: "Staff Portal", href: "/webapp/portal", icon: LayoutTemplate, roles: ['all'] },
      { label: "Analytics", href: "/webapp/reports/analytics", icon: BarChart, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'], module: 'enableAnalytics' },
      { label: "Daily Report", href: "/webapp/reports/daily", icon: FileText, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'], module: 'enableAnalytics' },
    ]
  },
  {
    title: "Operations",
    items: [
      { label: "POS", href: "/webapp/pos", icon: ShoppingBag, roles: ['super-manager', 'branch-manager', 'receptionist', 'admin', 'super-admin'] },
      { label: "Bookings", href: "/webapp/bookings", icon: List, roles: ['super-manager', 'branch-manager', 'receptionist', 'admin', 'super-admin'] },
      { label: "Orders", href: "/webapp/orders", icon: ClipboardList, roles: ['super-manager', 'branch-manager', 'receptionist', 'admin', 'super-admin'] },
      { label: "Check-in", href: "/webapp/checkin/quick", icon: UserCheck, roles: ['super-manager', 'branch-manager', 'receptionist', 'admin', 'super-admin'] },
      { label: "Rooms", href: "/webapp/operations/rooms", icon: DoorOpen, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'] },
      { label: "Signed Consents", href: "/webapp/operations/signed-consents", icon: FileSignature, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'] },
      { label: "Consent Forms", href: "/webapp/operations/consent-forms", icon: FileText, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'] },
      { label: "Kiosk Mode", href: "/kiosk/checkin", icon: Tablet, roles: ['super-manager', 'branch-manager', 'receptionist', 'admin', 'super-admin'] },
      { label: "Workflows", href: "/webapp/automation", icon: Workflow, roles: ['super-manager', 'admin', 'super-admin'], module: 'enableAutomation' },
    ]
  },
  {
    title: "NFC Management",
    items: [
      { label: "Dashboard", href: "/webapp/nfc", icon: LayoutDashboard, roles: ['super-manager', 'admin', 'super-admin'], module: 'enableNFC' },
      { label: "Cards", href: "/webapp/nfc/cards", icon: CreditCard, roles: ['super-manager', 'admin', 'super-admin'], module: 'enableNFC' },
      { label: "Inventory", href: "/webapp/nfc/inventory", icon: Package, roles: ['super-manager', 'admin', 'super-admin'], module: 'enableNFC' },
      { label: "Templates", href: "/webapp/nfc/templates", icon: LayoutTemplate, roles: ['super-manager', 'admin', 'super-admin'], module: 'enableNFC' },
      { label: "Designer", href: "/webapp/nfc/designer", icon: Palette, roles: ['super-manager', 'admin', 'super-admin'], module: 'enableNFC' },
      { label: "Analytics", href: "/webapp/nfc/usage", icon: BarChart, roles: ['super-manager', 'admin', 'super-admin'], module: 'enableNFC' },
      { label: "Requests", href: "/webapp/nfc/requests", icon: FileInput, roles: ['super-manager', 'admin', 'super-admin'], module: 'enableNFC' },
      { label: "Bulk Print", href: "/webapp/nfc/print", icon: Printer, roles: ['super-manager', 'admin', 'super-admin'], module: 'enableNFC' },
    ]
  },
  {
    title: "CRM & EMR",
    items: [
      { label: "Customers", href: "/webapp/customers", icon: Users, roles: ['all'] },
      { label: "Memberships", href: "/webapp/crm/memberships", icon: Crown, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'] },
      { label: "Loyalty Points", href: "/webapp/crm/loyalty", icon: Star, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'] },
      { label: "Beauty Journeys", href: "/webapp/crm/beauty-journeys", icon: Sparkles, roles: ['doctor', 'nurse', 'therapist', 'branch-manager', 'admin', 'super-admin'] },
      { label: "Treatment Records", href: "/webapp/emr/records", icon: Activity, roles: ['doctor', 'nurse', 'therapist', 'branch-manager', 'admin', 'super-admin'] },
      { label: "Treatment Courses", href: "/webapp/emr/courses", icon: GanttChart, roles: ['doctor', 'nurse', 'therapist', 'branch-manager', 'admin', 'super-admin'] },
      { label: "Prescriptions", href: "/webapp/emr/prescriptions", icon: Pill, roles: ['doctor', 'branch-manager', 'admin', 'super-admin'] },
      { label: "Surveys", href: "/webapp/crm/surveys", icon: ClipboardCheck, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'] },
    ]
  },
  {
    title: "Catalog & Content",
    items: [
      { label: "Services", href: "/webapp/services", icon: Sparkles, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'] },
      { label: "Products", href: "/webapp/products", icon: Tag, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'] },
      { label: "Packages", href: "/webapp/services/packages", icon: Layers, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'] },
      { label: "Categories", href: "/webapp/catalog/categories", icon: List, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'] },
      { label: "Instructions", href: "/webapp/content/instructions", icon: FileText, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'] },
      { label: "Blogs", href: "/webapp/content/blogs", icon: BookOpen, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'] },
      { label: "Media", href: "/webapp/content/media", icon: ImageIcon, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'] },
      { label: "Videos", href: "/webapp/content/videos", icon: Video, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'] },
      { label: "Galleries", href: "/webapp/content/galleries", icon: GalleryHorizontal, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'] },
      { label: "FAQs", href: "/webapp/content/faqs", icon: HelpCircle, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'] },
      { label: "Partners", href: "/webapp/content/partners", icon: Handshake, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'] },
    ]
  },
  {
    title: "Website Management",
    items: [
      { label: "Home Slider", href: "/webapp/content/home-slider", icon: LayoutTemplate, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'] },
      { label: "Pages", href: "/webapp/content/pages", icon: File, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'] },
      { label: "Blocks", href: "/webapp/content/blocks", icon: Box, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'] },
      { label: "Menus", href: "/webapp/content/menus", icon: Menu, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'] },
      { label: "Cookie Consent", href: "/webapp/settings/cookies", icon: ShieldCheck, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'] },
    ]
  },
  {
    title: "Marketing",
    items: [
      { label: "Overview", href: "/webapp/marketing", icon: Megaphone, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'], module: 'enableMarketing' },
      { label: "Reviews", href: "/webapp/marketing/reviews", icon: Star, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'], module: 'enableMarketing' },
      { label: "Promotions", href: "/webapp/marketing?tab=promotions", icon: Tag, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'], module: 'enableMarketing' },
      { label: "Coupons", href: "/webapp/marketing?tab=coupons", icon: Ticket, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'], module: 'enableMarketing' },
      { label: "Vouchers", href: "/webapp/marketing?tab=vouchers", icon: Gift, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'], module: 'enableMarketing' },
      { label: "Campaigns", href: "/webapp/marketing?tab=campaigns", icon: Mail, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'], module: 'enableMarketing' },
      { label: "Popups", href: "/webapp/marketing?tab=popups", icon: MessageSquareMore, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'], module: 'enableMarketing' },
      { label: "Social & Reputation", href: "/webapp/marketing?tab=social", icon: Share2, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'], module: 'enableMarketing' },
      { label: "Ad Tech", href: "/webapp/marketing?tab=ad-tech", icon: Target, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'], module: 'enableMarketing' },
      { label: "GMB Sync", href: "/webapp/marketing?tab=gmb-sync", icon: MapPin, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'], module: 'enableMarketing' },
    ]
  },
  {
    title: "Staff & HR",
    items: [
      { label: "Staff List", href: "/webapp/staff", icon: Users, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'], module: 'enableHr' },
      { label: "Shifts", href: "/webapp/staff/shifts", icon: CalendarClock, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'], module: 'enableHr' },
      { label: "Attendance", href: "/webapp/staff/attendance-manager", icon: Clock, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'], module: 'enableHr' },
      { label: "Leave Requests", href: "/webapp/staff/leave-requests", icon: CalendarOff, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'], module: 'enableHr' },
      { label: "My Attendance", href: "/webapp/staff/attendance", icon: Clock, roles: ['doctor', 'nurse', 'therapist', 'staff', 'receptionist', 'branch-manager', 'super-manager', 'admin', 'super-admin'], module: 'enableHr' },
      { label: "My Tasks", href: "/webapp/my-tasks", icon: ClipboardList, roles: ['doctor', 'nurse', 'therapist', 'staff'] },
      { label: "My Earnings", href: "/webapp/my-earnings", icon: Coins, roles: ['doctor', 'nurse', 'therapist', 'staff'] },
    ]
  },
  {
    title: "Finance & Inventory",
    items: [
      { label: "Finance", href: "/webapp/finance", icon: DollarSign, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'] },
      { label: "Invoices", href: "/webapp/finance/invoices", icon: FileText, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'] },
      { label: "Payments", href: "/webapp/finance/payments", icon: CreditCard, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'] },
      { label: "Transactions", href: "/webapp/finance/transactions", icon: ArrowLeftRight, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'] },
      { label: "Inventory", href: "/webapp/inventory", icon: Package, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'], module: 'enableInventory' },
      { label: "Purchase Orders", href: "/webapp/inventory/purchase-orders", icon: Truck, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'], module: 'enableInventory' },
      { label: "Expenses", href: "/webapp/finance/expenses", icon: Receipt, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'] },
      { label: "Cash Drawers", href: "/webapp/finance/cash-drawers", icon: Box, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'] },
      { label: "Commission", href: "/webapp/commission", icon: Coins, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'], module: 'enableHr' },
      { label: "Tip Payouts", href: "/webapp/tips", icon: Coins, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'] },
    ]
  },
  {
    title: "AI & Automation",
    items: [
      { label: "Workflows", href: "/webapp/automation", icon: Workflow, roles: ['super-manager', 'admin', 'super-admin'], module: 'enableAutomation' },
      { label: "AI Chat", href: "/webapp/ai/chat", icon: Bot, roles: ['all'], module: 'enableAiAssistant' },
      { label: "Provider Health", href: "/webapp/ai/provider-dashboard", icon: Activity, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'], module: 'enableAiAssistant' },
      { label: "AI Settings", href: "/webapp/settings/ai-assistant", icon: Settings, roles: ['super-manager', 'admin', 'super-admin'], module: 'enableAiAssistant' },
      { label: "Vector Store", href: "/webapp/ai/vector-store", icon: Database, roles: ['super-manager', 'admin', 'super-admin'], module: 'enableAiAssistant' },
      { label: "Knowledge Base", href: "/webapp/ai/knowledge-base", icon: BookOpen, roles: ['super-manager', 'admin', 'super-admin'], module: 'enableAiAssistant' },
      { label: "Cost Metrics", href: "/webapp/ai/costs", icon: DollarSign, roles: ['super-manager', 'admin', 'super-admin'], module: 'enableAiAssistant' },
      { label: "Test Failover", href: "/webapp/ai/test-failover", icon: Zap, roles: ['admin', 'super-admin'], module: 'enableAiAssistant' },
      { label: "Sync History", href: "/webapp/ai/sync-history", icon: History, roles: ['super-manager', 'admin', 'super-admin'], module: 'enableAiAssistant' },
    ]
  },
  {
    title: "Support",
    items: [
      { label: "Inbox", href: "/webapp/support/inbox", icon: MessageSquare, roles: ['super-manager', 'branch-manager', 'receptionist', 'admin', 'super-admin'] },
      { label: "Tickets", href: "/webapp/support/kanban", icon: Ticket, roles: ['super-manager', 'branch-manager', 'receptionist', 'admin', 'super-admin'] },
      { label: "Chat Sessions", href: "/webapp/support/sessions", icon: MessageCircle, roles: ['super-manager', 'branch-manager', 'receptionist', 'admin', 'super-admin'] },
      { label: "Canned Responses", href: "/webapp/support/canned-responses", icon: MessageSquareMore, roles: ['super-manager', 'branch-manager', 'receptionist', 'admin', 'super-admin'] },
      { label: "Channel Configs", href: "/webapp/support/channels", icon: Settings, roles: ['super-manager', 'admin', 'super-admin'] },
    ]
  },

  {
    title: "System",
    items: [
      { label: "Users", href: "/webapp/users", icon: UserCog, roles: ['super-manager', 'admin', 'super-admin'] },
      { label: "Roles", href: "/webapp/settings/roles", icon: BadgeCheck, roles: ['super-manager', 'admin', 'super-admin'] },
      { label: "Locations", href: "/webapp/locations", icon: MapPin, roles: ['super-manager', 'admin', 'super-admin'] },
      { label: "Modules", href: "/webapp/modules", icon: Package, roles: ['super-manager', 'admin', 'super-admin'] },
      { label: "Notifications", href: "/webapp/settings/notifications", icon: MessageSquare, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'] },
      { label: "Integrations", href: "/webapp/settings/integrations", icon: Globe, roles: ['super-manager', 'admin', 'super-admin'] },
      { label: "Backup", href: "/webapp/settings/backup", icon: ShieldCheck, roles: ['super-manager', 'admin', 'super-admin'] },
      { label: "Preferences", href: "/webapp/preferences", icon: User, roles: ['all'] },
      { label: "Settings", href: "/webapp/settings", icon: Settings, roles: ['super-manager', 'branch-manager', 'admin', 'super-admin'] },
    ]
  }
]

export function Sidebar({ userRoles, moduleConfig, className }: SidebarProps) {
  const pathname = usePathname()
  const { t } = useLanguage()
  const { isCollapsed, toggleSidebar, isMobileOpen, closeMobileSidebar } = useSidebar()
  const [isHovered, setIsHovered] = useState(false)
  
  // Dynamic Menu State
  const [menuItems, setMenuItems] = useState<MenuSection[]>(MENU_ITEMS);

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const res = await fetch('/api/globals/webapp-menu?depth=1');
        if (res.ok) {
          const data = await res.json();
          if (data && data.sections && data.sections.length > 0) {
             const dynamicMenu = data.sections.map((section: any) => ({
               title: section.title,
               items: section.items.map((item: any) => ({
                 label: item.label,
                 href: item.href,
                 icon: ICON_MAP[item.icon] || HelpCircle,
                 roles: item.roles?.map((r: any) => r.value || r) || ['all'],
                 module: item.module,
                 pinned: item.pinned,
                 exact: item.exact
               }))
             }));
             setMenuItems(dynamicMenu);
          }
        }
      } catch (e) {
        console.error("Failed to fetch dynamic menu", e);
      }
    };
    fetchMenu();
  }, []);
  
  // State for collapsible sections - Accordion mode
  const [openSection, setOpenSection] = useState<string | null>(null)

  // Initialize and sync with pathname
  useEffect(() => {
    const activeSection = menuItems.find(section => 
      section.title && section.items.some(item => 
        item.exact ? pathname === item.href : pathname.startsWith(item.href)
      )
    )
    if (activeSection?.title) {
      setOpenSection(activeSection.title)
    }
  }, [pathname, menuItems])

  const toggleSection = (title: string) => {
    setOpenSection(prev => prev === title ? null : title)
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
      {isMobileOpen && !className && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={closeMobileSidebar}
        />
      )}

      <aside 
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={cn(
        "fixed md:sticky top-0 z-50 h-screen bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 flex flex-col transition-all duration-300",
        (isCollapsed && !isHovered) ? "w-16" : "w-64",
        !className && (isMobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"),
        className
      )}>
        {/* Header / Logo */}
        <div className={cn(
          "h-16 flex items-center border-b border-gray-200 dark:border-gray-800",
          (isCollapsed && !isHovered) ? "justify-center px-2" : "justify-between px-6"
        )}>
           {(!isCollapsed || isHovered) ? (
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
           {!className && (
           <Button 
             variant="ghost" 
             size="icon" 
             className={cn("hidden md:flex h-8 w-8", (isCollapsed && !isHovered) && "w-full")}
             onClick={toggleSidebar}
           >
             {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
           </Button>
           )}
        </div>

        <ScrollArea className="flex-1">
          <nav className="p-2 space-y-6">
            {menuItems.map((section, i) => {
              const visibleItems = section.items.filter(item => hasRole(item.roles) && isModuleEnabled(item.module))
              if (visibleItems.length === 0) return null

              // RBAC: Only Admin/Manager can see category titles
              const canViewCategory = ['admin', 'manager', 'super-manager'].some(role => {
                  const roles = Array.isArray(userRoles) ? userRoles.map(r => typeof r === 'string' ? r : (r as any).slug || (r as any).name) : [];
                  return roles.includes(role);
              });

              const showTitle = section.title && canViewCategory;
              // If title is hidden (or no title), force section open (flattened view)
              const isSectionOpen = !section.title || !showTitle || openSection === section.title;

              return (
                <div key={i} className="space-y-2">
                  {showTitle && (!isCollapsed || isHovered) && (
                    <button 
                      onClick={() => toggleSection(section.title!)}
                      className="w-full flex items-center justify-between px-4 py-1 text-xs font-semibold text-gray-500 uppercase tracking-wider hover:text-gray-700 dark:hover:text-gray-300 transition-colors group"
                    >
                      <span suppressHydrationWarning>{t(section.title!)}</span>
                      {isSectionOpen ? (
                        <ChevronDown className="h-3 w-3 text-gray-400 group-hover:text-gray-600" />
                      ) : (
                        <ChevronRight className="h-3 w-3 text-gray-400 group-hover:text-gray-600" />
                      )}
                    </button>
                  )}
                  {showTitle && (isCollapsed && !isHovered) && (
                     <div className="h-px bg-gray-200 dark:bg-gray-800 mx-2 my-2" />
                  )}
                  
                  {(isSectionOpen || (isCollapsed && !isHovered)) && (
                  <div className="space-y-1">
                    {visibleItems.map((item) => {
                      const isActive = item.exact 
                        ? pathname === item.href
                        : pathname.startsWith(item.href)
                      
                      const Icon = item.icon

                      if (isCollapsed && !isHovered) {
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
                                <span suppressHydrationWarning>{t(item.label)}</span>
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
                          <span suppressHydrationWarning>{t(item.label)}</span>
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
            (isCollapsed && !isHovered) ? "p-2" : "p-4"
        )}>
          {/* Role Switcher - Only in Dev & Expanded */}
          {(!isCollapsed || isHovered) && (process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'production') && (
            <RoleSwitcher />
          )}

          <div className={cn("flex items-center gap-2", (isCollapsed && !isHovered) ? "flex-col" : "justify-between")}>
             <ThemeToggle />
             <LanguageSwitcher />
             <PushNotificationBell />
          </div>
        </div>
      </aside>
    </>
  )
}
