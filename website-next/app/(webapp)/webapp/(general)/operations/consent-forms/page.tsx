import React from 'react';
import { getPayloadClient } from "@/lib/payload";
import { Plus } from "lucide-react";
import ConsentFormList from './_components/ConsentFormList';
import Link from 'next/link';
import { Button } from "@/components/ui/button";

export const metadata = {
  title: 'Consent Forms | IVY Webapp',
  description: 'Manage consent form templates',
};

export default async function ConsentFormsPage({
  searchParams,
}: {
  searchParams: Promise<{
    page?: string;
    query?: string;
  }>;
}) {
  const resolvedParams = await searchParams;
  const page = Number(resolvedParams?.page) || 1;
  const limit = 10;

  const payload = await getPayloadClient();

  let consentFormsData: { docs: any[], totalPages: number, page: number } = { docs: [], totalPages: 1, page: 1 };

  try {
    const result = await payload.find({
      collection: 'consent-forms',
      limit,
      page,
      sort: 'title',
      depth: 1,
      locale: 'all',
    });
    consentFormsData = {
      docs: result.docs,
      totalPages: result.totalPages,
      page: result.page || 1
    };
  } catch (e) {
    console.log("Consent forms collection not found or empty");
  }

  // Fetch all categories for lookup and bulk assignment
  let allCategories: any[] = [];
  try {
    const { docs } = await payload.find({
      collection: 'categories',
      limit: 1000, // Increased limit for bulk assignment
      depth: 0,
      locale: 'all',
      select: { name: true },
    });
    allCategories = docs;
  } catch (e) {
    console.log("Categories not found");
  }

  // Fetch all services for bulk assignment
  let allServices: any[] = [];
  try {
    const { docs } = await payload.find({
      collection: 'services',
      limit: 1000,
      depth: 0,
      select: { title: true, name: true },
      where: { isInternal: { not_equals: true } }
    });
    allServices = docs;
  } catch (e) {
    console.log("Services not found");
  }

  return (
    <div className="space-y-6 p-6 h-[calc(100vh-6rem)] flex flex-col">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-playfair font-bold text-gray-900">Consent Forms</h1>
          <p className="text-gray-500">Manage consent form templates.</p>
        </div>
        <Link href="/webapp/operations/consent-forms/new">
          <Button className="bg-ivy-primary hover:bg-ivy-primary/90 text-white">
            <Plus className="w-4 h-4 mr-2" />
            Add Template
          </Button>
        </Link>
      </div>

      <div className="flex-1">
        <ConsentFormList
          data={consentFormsData.docs}
          totalPages={consentFormsData.totalPages}
          currentPage={consentFormsData.page}
          allCategories={allCategories.map((c: any) => ({ id: c.id, label: c.name || c.id }))}
          allServices={allServices.map((s: any) => ({ id: s.id, label: s.title || s.name || s.id }))}
        />
      </div>
    </div>
  );
}
