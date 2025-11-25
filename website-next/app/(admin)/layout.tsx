import React from 'react';
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { LayoutDashboard, Users, Package, DollarSign, Settings, LogOut } from "lucide-react";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user) {
    redirect("/auth/login");
  }

  const roles = session.user.roles || [];
  const isSuperAdmin = roles.includes('super-admin') || roles.includes('admin');

  if (!isSuperAdmin) {
    redirect("/"); // Redirect unauthorized users to home
  }

  return (
    <div className="min-h-screen bg-gray-100 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white shadow-md hidden md:flex flex-col">
        <div className="p-6 border-b">
          <h1 className="text-2xl font-playfair font-bold text-ivy-primary">IVY Admin</h1>
          <p className="text-xs text-gray-500 mt-1">Super Manager Portal</p>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          <Link href="/admin/dashboard" className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-ivy-primary/10 hover:text-ivy-primary rounded-lg transition-colors">
            <LayoutDashboard size={20} />
            <span className="font-medium">Dashboard</span>
          </Link>
          
          <Link href="/admin/users" className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-ivy-primary/10 hover:text-ivy-primary rounded-lg transition-colors">
            <Users size={20} />
            <span className="font-medium">Users & HR</span>
          </Link>
          
          <Link href="/admin/inventory" className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-ivy-primary/10 hover:text-ivy-primary rounded-lg transition-colors">
            <Package size={20} />
            <span className="font-medium">Inventory</span>
          </Link>
          
          <Link href="/admin/finance" className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-ivy-primary/10 hover:text-ivy-primary rounded-lg transition-colors">
            <DollarSign size={20} />
            <span className="font-medium">Finance</span>
          </Link>

          <Link href="/admin/settings" className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-ivy-primary/10 hover:text-ivy-primary rounded-lg transition-colors">
            <Settings size={20} />
            <span className="font-medium">Settings</span>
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
