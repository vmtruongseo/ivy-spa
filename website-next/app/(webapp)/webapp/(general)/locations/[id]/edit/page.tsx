import { auth } from "@/auth";
import { redirect, notFound } from "next/navigation";
import { checkPermission } from "@/lib/permissions";
import { getPayloadClient } from "@/lib/payload";
import { LocationForm } from "../../_components/location-form";

export default async function EditLocationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user) redirect('/login');

  const payload = await getPayloadClient();
  const currentUser = await payload.findByID({ 
    collection: 'users', 
    id: session.user.id,
    depth: 1 
  });

  // Check permissions
  if (!checkPermission(currentUser, 'core:locations:update')) {
    if (!currentUser.roles?.includes('admin') && !currentUser.roles?.includes('super-admin')) {
       redirect('/webapp/locations');
    }
  }

  let location: any;
  try {
    location = await payload.findByID({
      collection: 'locations',
      id,
      depth: 1,
    });
  } catch (error) {
    notFound();
  }

  // Map Payload data to Form data structure
  const initialData = {
    id: location.id,
    name: typeof location.name === 'string' ? location.name : (location.name?.vi || location.name?.en),
    type: location.type || 'physical',
    isPrimary: location.isPrimary || false,
    phone: location.phone,
    email: location.email,
    address: {
      street: location.address?.street,
      city: location.address?.city,
      province: location.address?.province,
      postalCode: location.address?.postalCode,
      country: location.address?.country,
    },
    status: location.status || 'active',
  };

  return (
    <div className="flex flex-col gap-6 p-6 max-w-3xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight font-playfair text-ivy-primary">Edit Location</h1>
        <p className="text-muted-foreground">Update branch details and settings.</p>
      </div>

      <LocationForm initialData={initialData} isEditing={true} />
    </div>
  );
}
