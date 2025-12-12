import React from 'react';
import { getPayloadClient } from "@/lib/payload";
import { notFound } from "next/navigation";
import CookieSettingsForm from './_components/CookieSettingsForm';

export const metadata = {
  title: 'Cookie Consent Settings | IVY Admin',
};

export default async function CookieSettingsPage() {
  const payload = await getPayloadClient();
  
  // Fetch Marketing Settings
  const settings = await payload.findGlobal({
    slug: 'marketing-settings',
  });

  if (!settings) {
    return <div>Settings not found. Please initialize Marketing Settings in CMS.</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Cookie Consent & Tracking</h1>
        <p className="text-muted-foreground">
          Configure tracking pixels and analytics IDs. These will be injected only when users grant consent.
        </p>
      </div>

      <div className="max-w-2xl">
        <CookieSettingsForm initialData={settings} />
      </div>
    </div>
  );
}
