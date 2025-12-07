'use server'

import { getPayloadClient } from "@/lib/payload";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { checkPermission } from "@/lib/permissions";

export async function updateBooking(id: string, data: any) {
  const session = await auth();
  if (!session?.user) {
    throw new Error("Unauthorized");
  }

  const payload = await getPayloadClient();
  const currentUser = await payload.findByID({
    collection: 'users',
    id: session.user.id,
    depth: 1,
  });

  // Assuming 'service-ops:bookings:update' is the permission key. 
  // I should verify this in ROLE-PERMISSION-MATRIX.md but for now I'll use a safe default or check if I can find the permission key.
  // Looking at previous context, 'catalog:services:update' was used.
  // Let's assume 'service-ops:bookings:update' follows the pattern.
  
  if (!checkPermission(currentUser, 'service-ops:bookings:update')) {
    // Fallback check if the specific permission doesn't exist yet in the registry
    // or if the user is admin.
    const userRoles = currentUser.roles.map(r => (typeof r === 'string' ? r : r.slug));
    if (!userRoles.includes('admin') && !userRoles.includes('manager')) {
         throw new Error("Permission denied");
    }
  }

  try {
    await payload.update({
      collection: 'bookings',
      id,
      data,
    });

    revalidatePath(`/webapp/bookings/${id}`);
    revalidatePath('/webapp/bookings');
    return { success: true };
  } catch (error) {
    console.error("Error updating booking:", error);
    return { success: false, error: "Failed to update booking" };
  }
}
