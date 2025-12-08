import React from 'react';
import { getPayloadClient } from "@/lib/payload";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileText, Plus } from "lucide-react";
import ConsentFormList from './consent-forms/_components/ConsentFormList';
import Link from 'next/link';
import { Button } from "@/components/ui/button";

export const metadata = {
  title: 'Operations | IVY Webapp',
};

export default async function OperationsPage({
  searchParams,
}: {
  searchParams: Promise<{
    tab?: string;
    page?: string;
  }>;
}) {
  const resolvedParams = await searchParams;
  const tab = resolvedParams?.tab || 'consent-forms';
  const page = Number(resolvedParams?.page) || 1;
  const limit = 10;

  const payload = await getPayloadClient();

  // Fetch Consent Forms
  let consentFormsData: { docs: any[], totalPages: number, page: number } = { docs: [], totalPages: 1, page: 1 };
  if (tab === 'consent-forms') {
    try {
      const result = await payload.find({
        collection: 'consent-forms',
        limit,
        page,
        sort: 'title',
        depth: 1,
      });
      consentFormsData = {
        docs: result.docs,
        totalPages: result.totalPages,
        page: result.page || 1
      };
    } catch (e) {
      console.log("Consent forms collection not found or empty");
    }
  }

  return (
    <div className="space-y-6 p-6 h-[calc(100vh-6rem)] flex flex-col">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-playfair font-bold text-gray-900">Operations</h1>
          <p className="text-gray-500">Manage operational forms and procedures.</p>
        </div>
        {tab === 'consent-forms' && (
          <Link href="/webapp/operations/consent-forms/new">
            <Button className="bg-ivy-primary hover:bg-ivy-primary/90 text-white">
              <Plus className="w-4 h-4 mr-2" />
              Add Template
            </Button>
          </Link>
        )}
      </div>

      <Tabs defaultValue={tab} className="space-y-6 flex-1 flex flex-col">
        <TabsList>
          <Link href="?tab=consent-forms">
            <TabsTrigger value="consent-forms" className="gap-2"><FileText size={16} /> Consent Forms</TabsTrigger>
          </Link>
        </TabsList>

        <TabsContent value="consent-forms" className="flex-1">
          <ConsentFormList 
            data={consentFormsData.docs} 
            totalPages={consentFormsData.totalPages}
            currentPage={consentFormsData.page}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
