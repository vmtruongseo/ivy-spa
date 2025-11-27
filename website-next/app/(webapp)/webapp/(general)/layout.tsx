import React from 'react';
import { auth } from "@/auth";
import { Sidebar } from '@/components/webapp/Sidebar';
import { Header } from '@/components/webapp/Header';
import { SidebarProvider } from '@/components/webapp/SidebarProvider';

export default async function GeneralLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  const roles = (session?.user?.roles as string[]) || [];
  // @ts-ignore
  const preferences = session?.user?.preferences;

  return (
    <SidebarProvider>
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar userRoles={roles} />
        <div className="flex-1 flex flex-col h-screen overflow-hidden">
          <Header userPreferences={preferences} />
          <main className="flex-1 overflow-y-auto p-6">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
