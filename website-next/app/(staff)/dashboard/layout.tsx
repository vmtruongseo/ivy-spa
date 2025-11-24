import React from 'react';
import Link from 'next/link';
import { Calendar, BarChart3, ShoppingBag, Users, Settings, LogOut, Home, List, DollarSign } from 'lucide-react';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col shrink-0">
        <div className="p-6 border-b border-gray-200">
          <h1 className="text-2xl font-playfair font-bold text-[#0ABAB5]">IVY Spa</h1>
          <p className="text-xs text-gray-500 mt-1">Staff Dashboard</p>
        </div>
        
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          <NavItem href="/dashboard" icon={Home} label="Overview" />
          <NavItem href="/dashboard/calendar" icon={Calendar} label="Calendar" />
          <NavItem href="/dashboard/bookings" icon={List} label="Booking Management" />
          <NavItem href="/dashboard/service-execution" icon={Users} label="My Treatments" />
          <NavItem href="/pos" icon={ShoppingBag} label="POS System" />
          <NavItem href="/dashboard/revenue" icon={BarChart3} label="Revenue" />
          <NavItem href="/dashboard/tips" icon={DollarSign} label="Tips & Commission" />
          <NavItem href="/dashboard/customers" icon={Users} label="Customers" />
          <div className="pt-4 mt-4 border-t border-gray-100">
            <NavItem href="/dashboard/settings" icon={Settings} label="Settings" />
          </div>
        </nav>

        <div className="p-4 border-t border-gray-200">
          <button className="flex w-full items-center gap-3 px-4 py-3 text-gray-600 rounded-lg hover:bg-red-50 hover:text-red-600 transition-colors">
            <LogOut className="w-5 h-5" />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden flex flex-col relative">
        {children}
      </main>
    </div>
  );
}

function NavItem({ href, icon: Icon, label }: { href: string; icon: any; label: string }) {
  return (
    <Link href={href} className="flex items-center gap-3 px-4 py-3 text-gray-600 rounded-lg hover:bg-[#0ABAB5]/10 hover:text-[#0ABAB5] transition-colors">
      <Icon className="w-5 h-5" />
      <span className="font-medium">{label}</span>
    </Link>
  );
}
