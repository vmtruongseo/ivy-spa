import React from 'react';
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { LayoutDashboard, Users, Package, DollarSign, Settings, LogOut } from "lucide-react";
import { Playfair, Montserrat } from "next/font/google";
import localFont from "next/font/local";
import "../globals.css";
import { Providers } from '@/components/providers';

const playfair = Playfair({
  subsets: ["latin", "vietnamese"],
  variable: "--font-playfair",
  display: "swap",
});

const montserrat = Montserrat({
  subsets: ["latin", "vietnamese"],
  variable: "--font-montserrat",
  display: "swap",
});

const futura = localFont({
  src: [
    { path: "../fonts/SFUFuturaLight.ttf", weight: "300", style: "normal" },
    { path: "../fonts/SFUFuturaLightOblique.ttf", weight: "300", style: "italic" },
    { path: "../fonts/SFUFuturaLight.ttf", weight: "400", style: "normal" },
    { path: "../fonts/SFUFuturaLightOblique.ttf", weight: "400", style: "italic" },
    { path: "../fonts/SFUFuturaRegular.ttf", weight: "500", style: "normal" },
    { path: "../fonts/SFUFuturaObliqueTTF.ttf", weight: "500", style: "italic" },
    { path: "../fonts/SFUFuturaHeavy.ttf", weight: "600", style: "normal" },
    { path: "../fonts/SFUFuturaHeavyOblique.ttf", weight: "600", style: "italic" },
    { path: "../fonts/SFUFuturaBold.ttf", weight: "700", style: "normal" },
    { path: "../fonts/SFUFuturaBoldOblique.ttf", weight: "700", style: "italic" },
    { path: "../fonts/SFUFuturaExtraBold.ttf", weight: "800", style: "normal" },
    { path: "../fonts/SFUFuturaExtraBoldOblique.ttf", weight: "800", style: "italic" },
  ],
  variable: "--font-futura",
  display: "swap",
});

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  const roles = session.user.roles || [];
  const isSuperAdmin = roles.includes('super-admin') || roles.includes('admin');
  const isBranchManager = roles.includes('branch-manager');

  if (!isSuperAdmin && !isBranchManager) {
    redirect("/"); // Redirect unauthorized users to home
  }

  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${playfair.variable} ${montserrat.variable} ${futura.variable} antialiased font-sans bg-gray-50`}>
        <Providers>
          <div className="min-h-screen bg-gray-100 flex">
            {/* Sidebar */}
      <aside className="w-64 bg-white shadow-md hidden md:flex flex-col">
        <div className="p-6 border-b">
          <h1 className="text-2xl font-playfair font-bold text-ivy-primary">IVY Admin</h1>
          <p className="text-xs text-gray-500 mt-1">{isSuperAdmin ? 'Super Manager Portal' : 'Branch Manager Portal'}</p>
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

          {isSuperAdmin && (
            <Link href="/admin/settings" className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-ivy-primary/10 hover:text-ivy-primary rounded-lg transition-colors">
              <Settings size={20} />
              <span className="font-medium">Settings</span>
            </Link>
          )}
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
        </Providers>
      </body>
    </html>
  );
}
