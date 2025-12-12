import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { checkPermission } from "@/lib/permissions";
import { getPayloadClient } from "@/lib/payload";
import { LocationForm } from "../_components/location-form";

export default async function CreateLocationPage() {
  const session = await auth();
  if (!session?.user) redirect('/login');

  const payload = await getPayloadClient();
  const currentUser = await payload.findByID({ 
    collection: 'users', 
    id: session.user.id,
    depth: 1 
  });

  // Check permissions
  if (!checkPermission(currentUser, 'core:locations:create')) {
    if (!currentUser.roles?.includes('admin') && !currentUser.roles?.includes('super-admin')) {
       redirect('/webapp/locations');
    }
  }

  return (
    <div className="flex flex-col gap-6 p-6 max-w-3xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight font-playfair text-ivy-primary">Add New Location</h1>
        <p className="text-muted-foreground">Create a new branch or virtual location.</p>
      </div>

      <LocationForm />
    </div>
  );
}
