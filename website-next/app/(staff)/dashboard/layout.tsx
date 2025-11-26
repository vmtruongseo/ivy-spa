import React from 'react';
import Link from 'next/link';
import { Calendar, BarChart3, ShoppingBag, Users, Settings, LogOut, Home, List, DollarSign, Package, FileText } from 'lucide-react';
import { auth } from "@/auth";
import PushNotificationBell from '@/components/PushNotificationBell';
import { isFeatureEnabled, ModuleConfig } from '@/config/modules';

type MenuItem = {
  href: string;
  icon: any;
  label: string;
  roles: string[];
  module?: keyof ModuleConfig;
  feature?: string;
};

const MENU_ITEMS: MenuItem[] = [
  { href: "/dashboard", icon: Home, label: "Overview", roles: ['staff', 'branch-manager', 'admin', 'super-admin'] },
  { href: "/dashboard/calendar", icon: Calendar, label: "Calendar", roles: ['staff', 'branch-manager', 'admin', 'super-admin'], module: 'sales', feature: 'bookings' },
  { href: "/dashboard/bookings", icon: List, label: "Booking Management", roles: ['branch-manager', 'admin', 'super-admin'], module: 'sales', feature: 'bookings' },
  { href: "/dashboard/service-execution", icon: Users, label: "My Treatments", roles: ['staff', 'branch-manager', 'admin', 'super-admin'], module: 'medical', feature: 'emr' },
  { href: "/pos", icon: ShoppingBag, label: "POS System", roles: ['staff', 'branch-manager', 'admin', 'super-admin'], module: 'sales', feature: 'pos' },
  { href: "/dashboard/revenue", icon: BarChart3, label: "Revenue", roles: ['branch-manager', 'admin', 'super-admin'], module: 'finance', feature: 'pnl' },
  { href: "/dashboard/tips", icon: DollarSign, label: "Tips & Commission", roles: ['staff', 'branch-manager', 'admin', 'super-admin'], module: 'finance', feature: 'payroll' },
  { href: "/dashboard/customers", icon: Users, label: "Customers", roles: ['branch-manager', 'admin', 'super-admin'], module: 'crm', feature: 'customer360' },
  { href: "/dashboard/inventory", icon: Package, label: "Inventory", roles: ['branch-manager', 'admin', 'super-admin'], module: 'inventory', feature: 'stockTake' },
  { href: "/dashboard/settings", icon: Settings, label: "Settings", roles: ['staff', 'branch-manager', 'admin', 'super-admin'] },
];

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  const userRoles = (session?.user?.roles as string[]) || [];

  const filteredMenu = MENU_ITEMS.filter(item => {
    const hasRole = item.roles.some(role => userRoles.includes(role));
    if (!hasRole) return false;

    if (item.module && item.feature) {
      // @ts-ignore
      return isFeatureEnabled(item.module, item.feature);
    }
    return true;
  });

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col shrink-0">
        <div className="p-6 border-b border-gray-200">
          <h1 className="text-2xl font-playfair font-bold text-[#0ABAB5]">IVY Spa</h1>
          <p className="text-xs text-gray-500 mt-1">Staff Dashboard</p>
        </div>
        
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {filteredMenu.map((item) => (
            <NavItem key={item.href} href={item.href} icon={item.icon} label={item.label} />
          ))}
        </nav>

        <div className="p-4 border-t border-gray-200">
          <Link href="/api/auth/signout" className="flex w-full items-center gap-3 px-4 py-3 text-gray-600 rounded-lg hover:bg-red-50 hover:text-red-600 transition-colors">
            <LogOut className="w-5 h-5" />
            <span className="font-medium">Logout</span>
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden flex flex-col relative">
        <header className="bg-white border-b border-gray-200 px-6 py-4 flex justify-end items-center">
            <PushNotificationBell />
        </header>
        <div className="flex-1 overflow-y-auto">
            {children}
        </div>
      </main>
    </div>
  );
}

function NavItem({ href, icon: Icon, label }: { href: string; icon: any; label: string }) {
  return (
    <Link href={href} className="flex items-center gap-3 px-4 py-4 text-gray-600 rounded-lg hover:bg-[#0ABAB5]/10 hover:text-[#0ABAB5] transition-colors">
      <Icon className="w-6 h-6" />
      <span className="font-medium text-lg">{label}</span>
    </Link>
  );
}
