import React from 'react';
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { LayoutDashboard, Users, Package, DollarSign, ClipboardList, LogOut } from "lucide-react";

export default async function ManagerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user) {
    redirect("/auth/login");
  }

  const roles = session.user.roles || [];
  const isManager = roles.includes('branch-manager') || roles.includes('super-admin') || roles.includes('admin');

  if (!isManager) {
    redirect("/");
  }

  return (
    <div className="min-h-screen bg-gray-100 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white shadow-md hidden md:flex flex-col">
        <div className="p-6 border-b">
          <h1 className="text-2xl font-playfair font-bold text-ivy-primary">IVY Manager</h1>
          <p className="text-xs text-gray-500 mt-1">Branch Management</p>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          <Link href="/manager/dashboard" className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-ivy-primary/10 hover:text-ivy-primary rounded-lg transition-colors">
            <LayoutDashboard size={20} />
            <span className="font-medium">Overview</span>
          </Link>
          
          <Link href="/manager/staff" className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-ivy-primary/10 hover:text-ivy-primary rounded-lg transition-colors">
            <Users size={20} />
            <span className="font-medium">Staff & Roster</span>
          </Link>
          
          <Link href="/manager/inventory" className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-ivy-primary/10 hover:text-ivy-primary rounded-lg transition-colors">
            <Package size={20} />
            <span className="font-medium">Inventory</span>
          </Link>
          
          <Link href="/manager/expenses" className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-ivy-primary/10 hover:text-ivy-primary rounded-lg transition-colors">
            <DollarSign size={20} />
            <span className="font-medium">Expenses</span>
          </Link>

          <Link href="/manager/approvals" className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-ivy-primary/10 hover:text-ivy-primary rounded-lg transition-colors">
            <ClipboardList size={20} />
            <span className="font-medium">Approvals</span>
          </Link>
        </nav>

        <div className="p-4 border-t">
          <div className="flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer transition-colors">
            <LogOut size={20} />
            <span className="font-medium">Sign Out</span>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-8">
        {children}
      </main>
    </div>
  );
}
