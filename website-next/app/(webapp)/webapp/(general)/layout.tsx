import React from 'react';
import { auth } from "@/auth";
import { Sidebar } from '@/components/webapp/Sidebar';
import { Header } from '@/components/webapp/Header';
import { SidebarProvider } from '@/components/webapp/SidebarProvider';
import { getPayloadClient } from "@/lib/payload";

// Disable static generation for all pages under this layout
// since they all use client-side context providers (toast, sidebar, etc.)
export const dynamic = 'force-dynamic'

export default async function GeneralLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  const roles = (session?.user?.roles as string[]) || [];
  // @ts-ignore
  const preferences = session?.user?.preferences;

  const payload = await getPayloadClient();
  let showSearch = true;
  let moduleConfig = {};

  try {
    const settings = await payload.findGlobal({ slug: 'general-settings' });
    if (settings.searchSettings?.showInHeader != null) {
      showSearch = settings.searchSettings.showInHeader;
    }

    const config = await payload.findGlobal({ slug: 'module-config' });
    if (config) {
      moduleConfig = config;
    }
  } catch (e) {
    // Fallback
  }

  return (
    <SidebarProvider>
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar userRoles={roles} moduleConfig={moduleConfig} />
        <div className="flex-1 flex flex-col h-screen overflow-hidden">
          <Header userPreferences={preferences} showSearch={showSearch} />
          <main className="flex-1 overflow-y-auto p-6">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
