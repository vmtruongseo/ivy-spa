import { getPayloadClient } from "@/lib/payload";
import { notFound, redirect } from 'next/navigation';
import { auth } from "@/auth";
import ConsentFormEditor from "../../../_components/ConsentFormEditor";

export default async function EditConsentFormPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user) redirect('/login');

  const payload = await getPayloadClient();
  
  const consentForm = await payload.findByID({
    collection: 'consent-forms',
    id,
  });

  if (!consentForm) {
    notFound();
  }

  return (
    <div className="container mx-auto py-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Edit Consent Form</h1>
        <p className="text-muted-foreground">
          Manage consent form details and scope.
        </p>
      </div>
      
      <ConsentFormEditor consentForm={consentForm} />
    </div>
  );
}
