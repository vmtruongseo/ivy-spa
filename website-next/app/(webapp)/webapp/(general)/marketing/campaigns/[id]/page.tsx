import React from 'react';
import { getPayloadClient } from "@/lib/payload";
import { notFound, redirect } from 'next/navigation';
import CampaignDetailView from './_components/campaign-detail-view';
import { Metadata } from 'next';
import { auth } from "@/auth";
import { checkPermission } from "@/lib/permissions";

export const metadata: Metadata = {
  title: 'Campaign Details | IVY Webapp',
};

export default async function CampaignDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) {
    redirect('/login');
  }

  const resolvedParams = await params;
  const payload = await getPayloadClient();

  try {
    // Fetch user with roles to check permissions
    const currentUser = await payload.findByID({
      collection: 'users',
      id: session.user.id,
      depth: 1,
    });

    if (!checkPermission(currentUser, 'marketing:campaigns:read')) {
      redirect('/webapp');
    }

    const campaign = await payload.findByID({
      collection: 'campaigns',
      id: resolvedParams.id,
      depth: 1,
    });

    if (!campaign) {
      return notFound();
    }

    return <CampaignDetailView campaign={campaign} />;
  } catch (error) {
    console.error("Error fetching campaign:", error);
    return notFound();
  }
}
