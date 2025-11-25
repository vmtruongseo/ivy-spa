import React from 'react';
import Link from 'next/link';
import { Calendar, BarChart3, ShoppingBag, Users, Settings, LogOut, Home, List, DollarSign } from 'lucide-react';
import { auth } from "@/auth";
import PushNotificationBell from '@/components/PushNotificationBell';

const MENU_ITEMS = [
  { href: "/dashboard", icon: Home, label: "Overview", roles: ['staff', 'branch-manager', 'admin', 'super-admin'] },
  { href: "/dashboard/calendar", icon: Calendar, label: "Calendar", roles: ['staff', 'branch-manager', 'admin', 'super-admin'] },
  { href: "/dashboard/bookings", icon: List, label: "Booking Management", roles: ['branch-manager', 'admin', 'super-admin'] },
  { href: "/dashboard/service-execution", icon: Users, label: "My Treatments", roles: ['staff', 'branch-manager', 'admin', 'super-admin'] },
  { href: "/pos", icon: ShoppingBag, label: "POS System", roles: ['staff', 'branch-manager', 'admin', 'super-admin'] },
  { href: "/dashboard/revenue", icon: BarChart3, label: "Revenue", roles: ['branch-manager', 'admin', 'super-admin'] },
  { href: "/dashboard/tips", icon: DollarSign, label: "Tips & Commission", roles: ['staff', 'branch-manager', 'admin', 'super-admin'] },
  { href: "/dashboard/customers", icon: Users, label: "Customers", roles: ['branch-manager', 'admin', 'super-admin'] },
  { href: "/dashboard/settings", icon: Settings, label: "Settings", roles: ['staff', 'branch-manager', 'admin', 'super-admin'] },
];

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  const userRoles = session?.user?.roles || [];

  const filteredMenu = MENU_ITEMS.filter(item => 
    item.roles.some(role => userRoles.includes(role))
  );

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
