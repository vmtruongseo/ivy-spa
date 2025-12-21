import React from 'react';
import { auth } from "@/auth";
import { Sidebar } from '@/components/webapp/Sidebar';
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SidebarProvider } from '@/components/webapp/SidebarProvider';

// Disable static generation for POS pages since they use client-side context providers
export const dynamic = 'force-dynamic'

export default async function POSLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  const roles = (session?.user?.roles as string[]) || [];

  return (
    <SidebarProvider>
      <div className="h-screen flex flex-col bg-gray-50 relative">
        {/* Floating Menu Button */}
        <div className="absolute top-4 left-4 z-50">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="bg-white shadow-md border-gray-200 hover:bg-gray-100">
                <Menu className="h-5 w-5 text-gray-700" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="p-0 w-64 border-r border-gray-200">
              <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
              <Sidebar userRoles={roles} className="static w-full h-full border-none translate-x-0" />
            </SheetContent>
          </Sheet>
        </div>
        <main className="flex-1 overflow-hidden">
          {children}
        </main>
      </div>
    </SidebarProvider>
  );
}
