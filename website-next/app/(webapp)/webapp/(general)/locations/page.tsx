import { getPayloadClient } from "@/lib/payload";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { checkPermission } from "@/lib/permissions";
import { LocationsListView } from "./_components/locations-list-view";
import { Location } from "./_components/columns";

export default async function LocationsPage() {
  const session = await auth();
  if (!session?.user) redirect('/login');

  const payload = await getPayloadClient();
  const currentUser = await payload.findByID({ 
    collection: 'users', 
    id: session.user.id,
    depth: 1 
  });

  // Check permissions
  if (!checkPermission(currentUser, 'core:locations:read')) {
    // Fallback for now if permission string is different
    if (!currentUser.roles?.includes('admin') && !currentUser.roles?.includes('super-admin')) {
       redirect('/webapp');
    }
  }

  const canCreate = checkPermission(currentUser, 'core:locations:create') || currentUser.roles?.includes('admin');
  const canUpdate = checkPermission(currentUser, 'core:locations:update') || currentUser.roles?.includes('admin');
  const canDelete = checkPermission(currentUser, 'core:locations:delete') || currentUser.roles?.includes('admin');

  // Fetch Locations
  const locationsResult = await payload.find({
    collection: 'locations',
    depth: 1,
    limit: 100,
    sort: 'name',
  });

  // Map Payload data to UI model
  const locations: Location[] = locationsResult.docs.map((doc: any) => ({
    id: doc.id,
    name: typeof doc.name === 'string' ? doc.name : (doc.name?.vi || doc.name?.en || 'Unnamed'),
    type: doc.type || 'physical',
    isPrimary: doc.isPrimary || false,
    address: {
      street: doc.address?.street,
      city: doc.address?.city,
      province: doc.address?.province,
    },
    contact: {
      phone: doc.phone,
      email: doc.email,
    },
    status: doc.status || 'active', // Assuming status field exists or defaulting
    updatedAt: doc.updatedAt,
  }));

  return (
    <div className="flex flex-col gap-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight font-playfair text-ivy-primary">Locations & Branches</h1>
          <p className="text-muted-foreground">Manage physical branches, virtual locations, and facility details.</p>
        </div>
      </div>

      <LocationsListView 
        data={locations} 
        permissions={{ canCreate, canUpdate, canDelete }} 
      />
    </div>
  );
}
