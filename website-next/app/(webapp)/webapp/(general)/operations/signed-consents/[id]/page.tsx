import React from 'react';
import { getPayloadClient } from "@/lib/payload";
import { notFound, redirect } from 'next/navigation';
import SignedConsentDetailView from './_components/signed-consent-detail-view';
import { Metadata } from 'next';
import { auth } from "@/auth";

export const metadata: Metadata = {
  title: 'Signed Consent Details | IVY Webapp',
};

export default async function SignedConsentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) {
    redirect('/login');
  }

  const resolvedParams = await params;
  const payload = await getPayloadClient();

  try {
    const consent = await payload.findByID({
      collection: 'signed-consents',
      id: resolvedParams.id,
      depth: 2,
    });

    if (!consent) {
      return notFound();
    }

    return <SignedConsentDetailView consent={consent} />;
  } catch (error) {
    console.error("Error fetching signed consent:", error);
    return notFound();
  }
}
