import React from 'react';
import { getPayloadClient } from "@/lib/payload";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileText } from "lucide-react";
import ConsentFormsList from './_components/ConsentFormsList';
import Link from 'next/link';

export const metadata = {
  title: 'Operations | IVY Webapp',
};

export default async function OperationsPage({
  searchParams,
}: {
  searchParams: Promise<{
    tab?: string;
  }>;
}) {
  const resolvedParams = await searchParams;
  const tab = resolvedParams?.tab || 'consent-forms';

  const payload = await getPayloadClient();

  // Fetch Consent Forms
  let consentForms: any[] = [];
  if (tab === 'consent-forms') {
    try {
      const { docs } = await payload.find({
        collection: 'consent-forms',
        limit: 100,
        sort: 'title',
      });
      consentForms = docs;
    } catch (e) {
      console.log("Consent forms collection not found or empty");
    }
  }

  return (
    <div className="space-y-6 p-6 h-[calc(100vh-6rem)] flex flex-col">
      <div>
        <h1 className="text-3xl font-playfair font-bold text-gray-900">Operations</h1>
        <p className="text-gray-500">Manage operational forms and procedures.</p>
      </div>

      <Tabs defaultValue={tab} className="space-y-6 flex-1 flex flex-col">
        <TabsList>
          <Link href="?tab=consent-forms">
            <TabsTrigger value="consent-forms" className="gap-2"><FileText size={16} /> Consent Forms</TabsTrigger>
          </Link>
        </TabsList>

        <TabsContent value="consent-forms" className="flex-1">
          <ConsentFormsList data={consentForms} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
